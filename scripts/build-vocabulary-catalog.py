#!/usr/bin/env python3
"""Build separate, attributed HSK 2.0, HSK 3.0 and RU/UZ translation assets."""
from __future__ import annotations
import argparse, collections, csv, json, re, shutil, urllib.request, zipfile
from pathlib import Path
import unicodedata

MARPALO_REPO = "marpalo/hsk-vocabulary-dataset"
MARPALO_SHA = "c24f2d32b6d03a39423eae871d3197df0df1edc8"
ZHONGDEX_REPO = "saymei/zhongdex"
ZHONGDEX_SHA = "8ee771fd915b2821a1302ff50c79d8932f80b0a8"
ZITOU_REPO = "Maqsudjonpolatov/hsk-chinese-uzbek-russian"
ZITOU_SHA = "759f6b2735774ace66ca277be65a20370b8a8b56"

HSK20_CEDICT_PINYIN_CORRECTIONS = {
    "越": ("è", "yuè"),
    "忽略": ("hūluè", "hūlüè"),
    "乐器": ("èqì", "yuèqì"),
    "拨": ("bá", "bō"),
    "巢穴": ("cháoé", "cháoxué"),
    "倔强": ("éjiàng", "juéjiàng"),
    "掠夺": ("luèduó", "lüèduó"),
    "岳母": ("èmǔ", "yuèmǔ"),
    "战略": ("zhànluè", "zhànlüè"),
}

POS_MAP = {
    "n":"noun","N":"noun","noun":"noun","v":"verb","V":"verb","verb":"verb",
    "adj":"adjective","Adj":"adjective","adjective":"adjective","adv":"adverb","Adv":"adverb","adverb":"adverb",
    "pron":"pronoun","Pron":"pronoun","pronoun":"pronoun","num":"numeral","Num":"numeral","numeral":"numeral",
    "prep":"preposition","Prep":"preposition","preposition":"preposition","conj":"conjunction","Conj":"conjunction","conjunction":"conjunction",
    "part":"particle","Part":"particle","particle":"particle","clf":"classifier","Clf":"classifier","classifier":"classifier",
    "m":"measure word","M":"measure word","measure":"measure word","int":"interjection","Int":"interjection","interjection":"interjection",
    "aux":"auxiliary","Aux":"auxiliary","auxiliary":"auxiliary","det":"determiner","Det":"determiner","determiner":"determiner",
    "onom":"onomatopoeia","Onomat":"onomatopoeia","phrase":"phrase","idiom":"idiom","character":"character",
    "suffix":"suffix","prefix":"prefix","phonetic":"phonetic","intj":"interjection",
    "abbr":"abbreviation","abbreviation":"abbreviation","excl":"interjection","exclamation":"interjection",
}

def norm_pinyin(value):
    return re.sub(r"\s+", "", unicodedata.normalize("NFC", str(value or "")).lower())

def norm_pinyin_num(value):
    return re.sub(r"[\s'’]+", "", unicodedata.normalize("NFC", str(value or "")).lower())

def base_pinyin(value):
    text = str(value or "").lower()
    for marked in "ǖǘǚǜ":
        text = text.replace(marked, "v")
    text = text.replace("ü", "v")
    return "".join(c for c in unicodedata.normalize("NFD", text) if unicodedata.category(c) != "Mn" and not c.isspace())

def clean_word(value):
    return re.sub(r"\d+$", "", str(value or "")).strip()

def unique_text(values):
    result = []
    for value in values:
        if isinstance(value, str) and value.strip() and value.strip() not in result:
            result.append(value.strip())
    return result

def merge_definition_text(existing, incoming):
    """Merge whole source glosses; semicolons inside a gloss are meaningful."""
    values = ([existing] if isinstance(existing, str) and existing.strip() else []) + list(incoming or [])
    return "; ".join(unique_text(values))

def merge_meanings(existing, incoming):
    """Merge complete source gloss strings without splitting embedded semicolons."""
    return unique_text(list(existing or []) + list(incoming or []))

def normalize_pos(values):
    result = []
    for value in values or []:
        mapped = POS_MAP.get(value, POS_MAP.get(str(value).lower(), str(value).lower()))
        if mapped and mapped not in result:
            result.append(mapped)
    return sorted(result)

def merge_attribution(existing, incoming):
    result = list(existing or [])
    seen = {(x.get("source"), x.get("sourceKey"), x.get("license")) for x in result}
    for item in incoming or []:
        key = (item.get("source"), item.get("sourceKey"), item.get("license"))
        if key not in seen:
            result.append(item)
            seen.add(key)
    return result

def download_repo(repo, sha, destination):
    destination.mkdir(parents=True, exist_ok=True)
    archive = destination / f"{repo.split('/')[-1]}-{sha[:8]}.zip"
    if not archive.exists():
        request = urllib.request.Request(f"https://github.com/{repo}/archive/{sha}.zip", headers={"User-Agent":"HanziPath-vocabulary-builder"})
        with urllib.request.urlopen(request, timeout=180) as response:
            archive.write_bytes(response.read())
    with zipfile.ZipFile(archive) as zipped:
        roots = sorted({name.split("/")[0] for name in zipped.namelist() if "/" in name})
        if not roots:
            raise RuntimeError(f"Could not find repository root in {archive}")
        root = destination / roots[0]
        if not root.exists():
            zipped.extractall(destination)
    return root

def resolve_source_dir(argument, repo, sha, cache):
    if argument:
        path = Path(argument).resolve()
        if not path.exists():
            raise FileNotFoundError(path)
        return path
    return download_repo(repo, sha, cache)

def load_old_translations(path):
    exact, by_word = collections.defaultdict(list), collections.defaultdict(list)
    if not path.exists():
        return exact, by_word
    data = json.loads(path.read_text(encoding="utf-8"))
    rows = data.get("entries", []) if isinstance(data, dict) else data
    for index, row in enumerate(rows):
        word, pinyin = row.get("hanzi", ""), row.get("pinyin", "")
        if not word or not pinyin:
            continue
        item = dict(row)
        item["_legacyId"] = row.get("sourceEntryKey") or f"review-row-{index+1:05d}"
        exact[(word, norm_pinyin(pinyin))].append(item)
        by_word[word].append(item)
    return exact, by_word

def load_zitou_translations(path):
    exact, by_word = collections.defaultdict(list), collections.defaultdict(list)
    with path.open(encoding="utf-8", newline="") as handle:
        for row in csv.DictReader(handle):
            word, pinyin_num = row.get("simplified", ""), row.get("pinyin_numeric", "")
            if word and pinyin_num:
                exact[(word, norm_pinyin_num(pinyin_num))].append(row)
                by_word[word].append(row)
    return exact, by_word

def find_old_translations(word, pinyin, exact, by_word):
    rows = exact.get((word, norm_pinyin(pinyin)), [])
    if rows:
        return rows
    candidates = [r for r in by_word.get(word, []) if base_pinyin(r.get("pinyin","")) == base_pinyin(pinyin)]
    if candidates and len({norm_pinyin(r.get("pinyin","")) for r in candidates}) == 1:
        return candidates
    all_rows = by_word.get(word, [])
    if all_rows and len({base_pinyin(r.get("pinyin","")) for r in all_rows}) == 1:
        return all_rows
    return []

def find_zitou_translations(entry, exact, by_word):
    word = entry["hanzi"]
    pinyin_num = norm_pinyin_num(entry.get("pinyinNum",""))
    rows = exact.get((word, pinyin_num), [])
    if rows:
        return rows
    candidates = [r for r in by_word.get(word, []) if base_pinyin(r.get("pinyin","")) == base_pinyin(entry.get("pinyin",""))]
    if candidates and len({norm_pinyin_num(r.get("pinyin_numeric","")) for r in candidates}) == 1:
        return candidates
    all_rows = by_word.get(word, [])
    if all_rows and len({norm_pinyin_num(r.get("pinyin_numeric","")) for r in all_rows}) == 1:
        return all_rows
    return []

def best_example(candidates):
    if not candidates:
        return None
    def score(item):
        headword, sentence = item
        slot = {"atLevel":0,"stretch":1,"easy":2}.get(headword.get("slot",""),3)
        band = headword.get("band") or sentence.get("zsg") or 7
        grade = sentence.get("zsg") or band
        return (0 if sentence.get("beyondHskTokens",0)==0 else 1, slot, abs(int(grade)-int(band)), int(sentence.get("charLen") or len(sentence.get("hanzi",""))), str(sentence.get("id","")))
    return min(candidates, key=score)[1]

def write_json(path, document):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(document, ensure_ascii=False, separators=(",",":")) + "\n", encoding="utf-8")
    print(f"Wrote {path} ({path.stat().st_size:,} bytes)")

def copy_source_licenses(marpalo_root, zhongdex_root, output_dir):
    output_dir.mkdir(parents=True, exist_ok=True)
    for source, target in [
        (zhongdex_root/"data"/"LICENSE", output_dir/"zhongdex-data-LICENSE.txt"),
        (zhongdex_root/"NOTICE", output_dir/"zhongdex-NOTICE.txt"),
        (marpalo_root/"LICENSE", output_dir/"marpalo-LICENSE.txt"),
        (marpalo_root/"NOTICE.md", output_dir/"marpalo-NOTICE.md"),
    ]:
        if source.exists():
            shutil.copyfile(source, target)

def build_catalog(marpalo_root, zhongdex_root, zitou_csv, old_path, hsk30_output, hsk20_output, translations_output):
    exact_old, old_by_word = load_old_translations(old_path)
    exact_zitou, zitou_by_word = load_zitou_translations(zitou_csv)

    examples_by_id = collections.defaultdict(list)
    examples_by_reading = collections.defaultdict(list)
    sentence_path = zhongdex_root/"data"/"sentences.jsonl"
    sentence_count = 0
    for line in sentence_path.open(encoding="utf-8"):
        if not line.strip():
            continue
        sentence = json.loads(line)
        sentence_count += 1
        if not sentence.get("hanzi") or not sentence.get("pinyin") or not sentence.get("english"):
            continue
        for headword in sentence.get("headwords", []):
            if headword.get("wordId"):
                examples_by_id[headword["wordId"]].append((headword, sentence))
                identity = str(headword["wordId"]).split(":")
                if len(identity) >= 4 and headword.get("simplified"):
                    examples_by_reading[(headword["simplified"], norm_pinyin_num(identity[2]))].append((headword, sentence))

    # HSK 3.0 (2026) with CC-CEDICT definitions and graded examples: CC BY-SA.
    hsk3_rows = json.loads((zhongdex_root/"data"/"hsk_bands.json").read_text(encoding="utf-8"))
    # A small number of HSK 3.0 rows have no CC-CEDICT gloss in the Zhongdex
    # snapshot. Fill only those gaps from the same licensed CC-CEDICT field.
    cedict_fallback = collections.defaultdict(list)
    for file in sorted((marpalo_root/"data").glob("hsk30-words-*.json")):
        payload = json.loads(file.read_text(encoding="utf-8"))
        for item in payload.get("items", []):
            word = clean_word(item.get("word", ""))
            for definition in item.get("full_definitions", []):
                pinyin_num = norm_pinyin_num(definition.get("pinyin_num", ""))
                if word and pinyin_num:
                    cedict_fallback[(word, pinyin_num)] = unique_text(
                        cedict_fallback[(word, pinyin_num)] + list(definition.get("meanings", []))
                    )

    hsk30 = {}
    for row in hsk3_rows:
        word = row.get("simplified","").strip()
        pinyin = row.get("pinyin",{}).get("marked","")
        pinyin_num = row.get("pinyin",{}).get("numbered","")
        if not word or not pinyin:
            continue
        key = (word, norm_pinyin_num(pinyin_num) or norm_pinyin(pinyin))
        band = row.get("hsk",{}).get("band2026")
        meanings = unique_text([d.get("text","") for d in row.get("definitions",[])])
        fallback_meanings = cedict_fallback.get((word, norm_pinyin_num(pinyin_num)), [])
        if not meanings and fallback_meanings:
            meanings = fallback_meanings
        pos = normalize_pos(list(row.get("pos",[])) + [definition.get("pos","") for definition in row.get("definitions",[])])
        attribution = [
            {"source":d.get("source",""),"sourceKey":d.get("sourceKey",""),"license":d.get("license","")}
            for d in row.get("definitions",[]) if d.get("source") or d.get("license")
        ]
        if not attribution and fallback_meanings:
            attribution = [{"source":"CC-CEDICT","sourceKey":f"{word}|{norm_pinyin_num(pinyin_num)}","license":"CC BY-SA 4.0"}]
        example = best_example(examples_by_id.get(row.get("id",""),[]))
        if key not in hsk30:
            hsk30[key] = {
                "sourceEntryKey":f"hsk3:{word}:{norm_pinyin_num(pinyin_num)}",
                "wordKey":f"{word}|{norm_pinyin_num(pinyin_num)}",
                "hanzi":word,"traditional":row.get("traditional",word),
                "pinyin":pinyin,"pinyinNum":pinyin_num,
                "en":"; ".join(meanings),"enStatus":"source_verified" if meanings else "missing_translation",
                "membershipStatus":"source_verified",
                "level20":None,"level30":band,"level20Memberships":[],
                "level30Memberships":[band] if band is not None else [],
                "partOfSpeech":pos,
                "example":example.get("hanzi","") if example else "",
                "examplePinyin":example.get("pinyin","") if example else "",
                "exampleRu":"","exampleEn":example.get("english","") if example else "",
                "exampleUz":"","exampleSource":"Zhongdex / SayMei",
                "exampleSourceId":example.get("id","") if example else "",
                "exampleLicense":"CC BY-SA 4.0",
                "exampleStatus":"source_curated_unverified" if example else "missing",
                "legacyIds":[],"sourceIds":unique_text(list(row.get("sourceIds",[]))),
                "definitionAttribution":merge_attribution([],attribution),
                "membershipSource":"HSK 3.0 (2026) word list, Zhongdex",
                "definitionSource":"CC-CEDICT","dataLicense":"CC BY-SA 4.0",
            }
        else:
            current=hsk30[key]
            current["en"]=merge_definition_text(current["en"], meanings)
            current["partOfSpeech"]=sorted(set(current["partOfSpeech"])|set(pos))
            current["sourceIds"]=unique_text(current["sourceIds"]+list(row.get("sourceIds",[])))
            current["definitionAttribution"]=merge_attribution(current["definitionAttribution"],attribution)
            if band is not None:
                current["level30Memberships"]=sorted(set(current["level30Memberships"]+[band]))
                current["level30"]=min(current["level30Memberships"])
            if not current["example"] and example:
                current["example"]=example.get("hanzi","")
                current["examplePinyin"]=example.get("pinyin","")
                current["exampleEn"]=example.get("english","")
                current["exampleSourceId"]=example.get("id","")
                current["exampleStatus"]="source_curated_unverified"

    # HSK 2.0 list: use only its CC BY 4.0 official glosses, not the separate
    # CC-CEDICT full_definitions field (which is CC BY-SA).
    hsk20_files=sorted((marpalo_root/"data").glob("hsk20-words-*.json"))
    hsk20_source_rows=0
    hsk20={}
    for file in hsk20_files:
        payload=json.loads(file.read_text(encoding="utf-8"))
        hsk20_source_rows+=int(payload.get("count",len(payload.get("items",[]))))
        for item in payload.get("items",[]):
            word=clean_word(item.get("word",""))
            level=(item.get("hsk20") or {}).get("level")
            for definition in item.get("official_definitions",[]):
                pinyin=definition.get("pinyin","")
                pinyin_num=definition.get("pinyin_num","")
                if not word or not pinyin:
                    continue
                key=(word,norm_pinyin_num(pinyin_num) or norm_pinyin(pinyin))
                meanings=unique_text(definition.get("meanings",[]))
                pos=normalize_pos([definition.get("pos","")])
                attribution=[{"source":"Marpalo HSK Vocabulary Dataset","sourceKey":str(item.get("id","")),"license":"CC BY 4.0"}]
                if key not in hsk20:
                    hsk20[key]={
                        "sourceEntryKey":f"hsk20:{word}:{norm_pinyin_num(pinyin_num)}",
                        "wordKey":f"{word}|{norm_pinyin_num(pinyin_num)}",
                        "hanzi":word,"traditional":word,"pinyin":pinyin,"pinyinNum":pinyin_num,
                        "en":"; ".join(meanings),"_meanings":meanings,"enStatus":"source_verified" if meanings else "missing_translation",
                        "membershipStatus":"source_verified","level20":level,"level30":None,
                        "level20Memberships":[level] if level is not None else [],"level30Memberships":[],
                        "partOfSpeech":pos,"example":"","examplePinyin":"","exampleRu":"",
                        "exampleEn":"","exampleUz":"","exampleSource":"","exampleSourceId":"",
                        "exampleLicense":"","exampleStatus":"missing","legacyIds":[],
                        "sourceIds":[str(item.get("id",""))] if item.get("id") else [],
                        "definitionAttribution":merge_attribution([],attribution),
                        "membershipSource":"HSK 2.0 (2009) word list, Marpalo",
                        "definitionSource":"Official HSK 2.0 gloss","dataLicense":"CC BY 4.0",
                    }
                else:
                    current=hsk20[key]
                    current["_meanings"]=merge_meanings(current.get("_meanings", []),meanings)
                    current["partOfSpeech"]=sorted(set(current["partOfSpeech"])|set(pos))
                    current["sourceIds"]=unique_text(current["sourceIds"]+[str(item.get("id",""))])
                    current["definitionAttribution"]=merge_attribution(current["definitionAttribution"],attribution)
                    if level is not None:
                        current["level20Memberships"]=sorted(set(current["level20Memberships"]+[level]))
                        current["level20"]=min(current["level20Memberships"])

    # Finalize complete HSK 2.0 gloss strings after merging source definitions.
    # A gloss can contain semicolons, so never split rendered text to deduplicate it.
    for entry in hsk20.values():
        entry["en"]="; ".join(entry.pop("_meanings", []))

    # HSK 2.0 examples are a separate CC BY-SA overlay. Keeping them separate

    
    # HSK 2.0 CC-CEDICT definitions and source-backed reading corrections are
    # kept in a separate CC BY-SA 4.0 asset; the official-gloss asset stays CC BY 4.0.
    def matching_catalog_reading(word, pinyin):
        wanted = base_pinyin(pinyin)
        for catalog in (hsk30, hsk20):
            for candidate in catalog.values():
                if candidate["hanzi"] == word and base_pinyin(candidate.get("pinyin", "")) == wanted:
                    return candidate
        return None

    hsk20_source_items = []
    for file in hsk20_files:
        hsk20_source_items.extend(json.loads(file.read_text(encoding="utf-8")).get("items", []))

    hsk20_cedict_entries = {}
    hsk20_cedict_overrides = []
    hsk20_cedict_pinyin_corrections = []
    hsk20_missing_official_rows = 0
    hsk20_missing_with_cedict_rows = 0
    hsk20_missing_without_definitions = []

    for item in hsk20_source_items:
        if item.get("official_definitions", []):
            continue
        hsk20_missing_official_rows += 1
        full_definitions = item.get("full_definitions", [])
        if full_definitions:
            hsk20_missing_with_cedict_rows += 1
        else:
            hsk20_missing_without_definitions.append({
                "sourceId": str(item.get("id", "")),
                "hanzi": item.get("word", ""),
                "level20": (item.get("hsk20") or {}).get("level"),
                "reason": "No official_definitions and no CC-CEDICT full_definitions in the pinned source snapshot.",
            })
        word = clean_word(item.get("word", ""))
        level = (item.get("hsk20") or {}).get("level")
        for definition in full_definitions:
            pinyin = definition.get("pinyin", "")
            source_num = definition.get("pinyin_num", "")
            meanings = unique_text(definition.get("meanings", []))
            if not word or not pinyin or not source_num or not meanings:
                continue
            matching = matching_catalog_reading(word, pinyin)
            canonical_num = matching.get("pinyinNum") if matching else source_num
            word_key = matching.get("wordKey") if matching else f"{word}|{norm_pinyin_num(canonical_num)}"
            source_key = f"hsk20-cedict:{item.get('id', '')}:{norm_pinyin_num(source_num)}"
            entry = {
                "sourceEntryKey": source_key,
                "wordKey": word_key,
                "hanzi": word,
                "traditional": item.get("traditional", word),
                "pinyin": pinyin,
                "pinyinNum": canonical_num,
                "en": "; ".join(meanings),
                "enStatus": "source_verified",
                "membershipStatus": "source_verified",
                "level20": level,
                "level30": None,
                "level20Memberships": [level] if level is not None else [],
                "level30Memberships": [],
                "partOfSpeech": normalize_pos([definition.get("pos", "")]),
                "ru": "",
                "uz": None,
                "ruStatus": "missing_translation",
                "uzStatus": "missing_translation",
                "translationSource": "",
                "translationLicense": "",
                "frequencyRank": None,
                "legacyIds": [],
                "sourceIds": [str(item.get("id", ""))] if item.get("id") else [],
                "definitionAttribution": [{
                    "source": "CC-CEDICT",
                    "sourceKey": f"{word}|{norm_pinyin_num(source_num)}",
                    "license": "CC BY-SA 4.0",
                }],
                "membershipSource": "HSK 2.0 (2009) word list, Marpalo",
                "definitionSource": "CC-CEDICT",
                "dataLicense": "CC BY-SA 4.0",
            }
            if word_key in hsk20_cedict_entries:
                raise ValueError(f"Duplicate HSK 2.0 CC-CEDICT overlay wordKey: {word_key}")
            hsk20_cedict_entries[word_key] = entry

    for word, (old_pinyin, corrected_pinyin) in HSK20_CEDICT_PINYIN_CORRECTIONS.items():
        base_entry = next((entry for entry in hsk20.values()
                           if entry["hanzi"] == word and entry["pinyin"] == old_pinyin), None)
        source_item = next((item for item in hsk20_source_items
                            if clean_word(item.get("word", "")) == word), None)
        if not base_entry or not source_item:
            raise ValueError(f"Missing HSK 2.0 source row for pinyin correction: {word}")
        definition = next((d for d in source_item.get("full_definitions", [])
                           if norm_pinyin(d.get("pinyin", "")) == norm_pinyin(corrected_pinyin)), None)
        if not definition:
            raise ValueError(f"Missing CC-CEDICT confirmation for pinyin correction: {word}")
        matching = matching_catalog_reading(word, definition["pinyin"])
        canonical_num = matching.get("pinyinNum") if matching else definition.get("pinyin_num", "")
        source_num = definition.get("pinyin_num", "")
        entry = {
            "sourceEntryKey": base_entry["sourceEntryKey"],
            "wordKey": base_entry["wordKey"],
            "hanzi": word,
            "traditional": base_entry.get("traditional", word),
            "pinyin": definition["pinyin"],
            "pinyinNum": canonical_num,
            "en": "; ".join(unique_text(definition.get("meanings", []))),
            "enStatus": "source_verified",
            "membershipStatus": base_entry.get("membershipStatus", "source_verified"),
            "level20": base_entry.get("level20"),
            "level30": None,
            "level20Memberships": base_entry.get("level20Memberships", []),
            "level30Memberships": [],
            "partOfSpeech": normalize_pos([definition.get("pos", "")]),
            "ru": "",
            "uz": None,
            "ruStatus": "missing_translation",
            "uzStatus": "missing_translation",
            "translationSource": "",
            "translationLicense": "",
            "frequencyRank": None,
            "legacyIds": unique_text(list(base_entry.get("legacyIds", [])) + [
                f"dictionary:{word}|{norm_pinyin(old_pinyin)}"
            ]),
            "sourceIds": list(base_entry.get("sourceIds", [])),
            "definitionAttribution": [{
                "source": "CC-CEDICT",
                "sourceKey": f"{word}|{norm_pinyin_num(source_num)}",
                "license": "CC BY-SA 4.0",
            }],
            "membershipSource": "HSK 2.0 (2009) word list, Marpalo",
            "definitionSource": "CC-CEDICT",
            "dataLicense": "CC BY-SA 4.0",
        }
        if base_entry["wordKey"] in hsk20_cedict_entries:
            raise ValueError(f"Pinyin override collides with HSK 2.0 CC-CEDICT entry: {base_entry['wordKey']}")
        hsk20_cedict_entries[base_entry["wordKey"]] = entry
        hsk20_cedict_overrides.append(base_entry["wordKey"])
        hsk20_cedict_pinyin_corrections.append({
            "hanzi": word,
            "from": old_pinyin,
            "to": definition["pinyin"],
            "sourceId": str(source_item.get("id", "")),
            "sourcePinyinNum": source_num,
            "preservedWordKey": base_entry["wordKey"],
        })

    hsk20_cedict_entries_list = sorted(
        hsk20_cedict_entries.values(), key=lambda entry: (entry["hanzi"], norm_pinyin(entry["pinyin"]))
    )
    hsk20_cedict_document = {
        "schema": "hanzipath/hsk20-cedict-overlay/v1",
        "license": "CC BY-SA 4.0",
        "sources": {
            "membership": {
                "repository": MARPALO_REPO,
                "commit": MARPALO_SHA,
                "description": "HSK 2.0 (2009) word-list membership and levels",
                "license": "CC BY 4.0",
            },
            "definitions": {
                "source": "CC-CEDICT",
                "home": "https://cc-cedict.org",
                "license": "CC BY-SA 4.0",
                "attribution": "This overlay uses the CC-CEDICT full_definitions field distributed by Marpalo. Credit CC-CEDICT and retain CC BY-SA 4.0. The data is re-keyed to HanziPath word-reading IDs and reformatted.",
            },
        },
        "stats": {
            "sourceRowsWithoutOfficialDefinitions": hsk20_missing_official_rows,
            "sourceRowsWithCcedictDefinitions": hsk20_missing_with_cedict_rows,
            "sourceRowsWithoutDefinitions": len(hsk20_missing_without_definitions),
            "uniqueCcedictWordReadings": sum(
                1 for entry in hsk20_cedict_entries_list
                if entry["sourceEntryKey"].startswith("hsk20-cedict:")
            ),
            "pinyinCorrectionCount": len(hsk20_cedict_pinyin_corrections),
            "totalOverlayEntries": len(hsk20_cedict_entries_list),
        },
        "overrides": sorted(set(hsk20_cedict_overrides)),
        "pinyinCorrections": hsk20_cedict_pinyin_corrections,
        "unresolved": hsk20_missing_without_definitions,
        "entries": hsk20_cedict_entries_list,
    }

# HSK 2.0 examples are a separate CC BY-SA overlay. Keeping them separate
    # prevents the HSK 2.0 CC BY 4.0 word-list asset from inheriting CC BY-SA.
    hsk20_examples=[]
    for entry in hsk20.values():
        candidates=examples_by_reading.get((entry["hanzi"], norm_pinyin_num(entry.get("pinyinNum",""))), [])
        example=best_example(candidates)
        if example:
            hsk20_examples.append({
                "wordKey":entry["wordKey"],
                "example":example.get("hanzi",""),
                "examplePinyin":example.get("pinyin",""),
                "exampleEn":example.get("english",""),
                "exampleSource":"Zhongdex / SayMei",
                "exampleSourceId":example.get("id",""),
                "exampleLicense":"CC BY-SA 4.0",
                "exampleStatus":"source_curated_unverified",
            })

    # RU/UZ translations are a separate CC BY 4.0 asset, never folded into
    # the CC BY-SA vocabulary/example corpus.
    translations=[]
    entries_with_zitou=0
    entries_with_old_fallback=0
    legacy_migrated=0
    all_keys=sorted(set(hsk30)|set(hsk20))
    for key in all_keys:
        primary=hsk30.get(key) or hsk20[key]
        word,pinyin=primary["hanzi"],primary["pinyin"]
        zitou_rows=find_zitou_translations(primary,exact_zitou,zitou_by_word)
        old_rows=find_old_translations(word,pinyin,exact_old,old_by_word)
        legacy_ids=[row["_legacyId"] for row in old_rows]
        if legacy_ids:
            if key in hsk30:
                hsk30[key]["legacyIds"]=unique_text(hsk30[key]["legacyIds"]+legacy_ids)
            if key in hsk20:
                hsk20[key]["legacyIds"]=unique_text(hsk20[key]["legacyIds"]+legacy_ids)
            legacy_migrated+=len(legacy_ids)

        if zitou_rows:
            ru_values=unique_text([row.get("russian","") for row in zitou_rows])
            uz_values=unique_text([row.get("uzbek","") for row in zitou_rows])
            traditional_values=unique_text([row.get("traditional","") for row in zitou_rows])
            source="Maqsudjonpolatov / Zitou HSK Chinese–Uzbek–Russian"
            license_name="CC BY 4.0"
            ru_status="ai_assisted_unverified"
            uz_status="ai_assisted_unverified"
            ranks=[int(row["frequency_rank"]) for row in zitou_rows if str(row.get("frequency_rank","")).isdigit()]
            frequency_rank=min(ranks) if ranks else None
            entries_with_zitou+=1
        elif old_rows:
            ru_values=unique_text([row.get("ru","") for row in old_rows])
            uz_values=unique_text([row.get("uz","") for row in old_rows])
            traditional_values=unique_text([row.get("traditional","") for row in old_rows])
            source="HanziPath HSK vocabulary review dataset"
            license_name="CC BY-SA 4.0"
            ru_status=" / ".join(unique_text([row.get("ruStatus","") for row in old_rows])) or "source_unverified"
            uz_status=" / ".join(unique_text([row.get("uzStatus","") for row in old_rows])) or "source_unverified"
            frequency_rank=None
            entries_with_old_fallback+=1
        else:
            continue

        ru,uz=" / ".join(ru_values)," / ".join(uz_values)
        if not ru and not uz:
            continue
        translations.append({
            "wordKey":primary["wordKey"],"hanzi":word,"pinyinNum":primary.get("pinyinNum",""),
            "traditional":traditional_values[0] if traditional_values else primary.get("traditional",word),
            "ru":ru,"uz":uz,
            "ruStatus":ru_status if ru else "missing_translation",
            "uzStatus":uz_status if uz else "missing_translation",
            "translationSource":source,"translationLicense":license_name,
            "frequencyRank":frequency_rank,
        })

    sort_key=lambda e:(e["hanzi"],norm_pinyin(e["pinyin"]),e["sourceEntryKey"])
    hsk30_entries=sorted(hsk30.values(),key=sort_key)
    hsk20_entries=sorted(hsk20.values(),key=sort_key)
    translations.sort(key=lambda e:(e["hanzi"],e["wordKey"]))
    translation_keys={entry["wordKey"] for entry in translations}
    total_keys=len(all_keys)
    example_count=sum(1 for entry in hsk30_entries if entry["example"])
    stats={
        "hsk30SourceRows":len(hsk3_rows),
        "hsk30UniqueWordReadings":len(hsk30_entries),
        "hsk30EntriesWithExamples":example_count,
        "hsk30ExampleCoveragePercent":round(example_count/max(1,len(hsk30_entries))*100,2),
        "hsk20SourceRows":hsk20_source_rows,
        "hsk20UniqueWordReadings":len(hsk20_entries),
        "combinedUniqueWordReadings":total_keys,
        "entriesWithZitouTranslations":entries_with_zitou,
        "hsk20EntriesWithExamples":len(hsk20_examples),
        "hsk20ExampleCoveragePercent":round(len(hsk20_examples)/max(1,len(hsk20_entries))*100,2),
        "entriesWithOldCandidateFallback":entries_with_old_fallback,
        "entriesWithRussianOrUzbek":len(translation_keys),
        "missingTranslations":total_keys-len(translation_keys),
        "legacyProgressIdsMigrated":legacy_migrated,
        "sentenceSourceRows":sentence_count,
    }

    sources_hsk30={
        "repository":ZHONGDEX_REPO,"commit":ZHONGDEX_SHA,
        "description":"HSK 3.0 (2026) word list, CC-CEDICT definitions and graded example sentences",
        "license":"CC BY-SA 4.0",
        "attribution":"Zhongdex by SayMei — https://zhongdex.org — CC BY-SA 4.0. Contains data from CC-CEDICT (CC BY-SA 4.0) and the HSK 3.0 (2026) word list.",
    }
    sources_hsk20={
        "repository":MARPALO_REPO,"commit":MARPALO_SHA,
        "description":"HSK 2.0 (2009) word list and official glosses","license":"CC BY 4.0",
    }
    sources_translations={
        "repository":ZITOU_REPO,"commit":ZITOU_SHA,
        "description":"HSK Chinese–Uzbek–Russian vocabulary; AI-assisted translations","license":"CC BY 4.0",
    }
    sources_review={
        "source":"HanziPath HSK vocabulary review dataset",
        "path":"public/vocabulary-review.json",
        "description":"Existing 11,147-entry review bundle; includes source-backed and AI-draft Russian/Uzbek translations with per-field review status.",
        "license":"CC BY-SA 4.0",
        "attribution":[
            {"name":"HearMandarin","url":"https://hearmandarin.com/datasets/","license":"CC BY 4.0"},
            {"name":"Zitou","url":"https://huggingface.co/datasets/Maqsudjonpolatov/hsk-chinese-uzbek-russian","license":"CC BY 4.0"},
            {"name":"HanziBook / CC-CEDICT","url":"https://hanzibook.com/ru/hsk-3-0","license":"CC BY-SA 4.0"},
        ],
    }

    hsk30_document={
        "schema":"hanzipath/hsk30-catalog/v1","license":"CC BY-SA 4.0",
        "sources":{"hsk30":sources_hsk30,"ccCedict":{
            "source":"CC-CEDICT","home":"https://www.mdbg.net/chinese/dictionary?page=cc-cedict",
            "license":"CC BY-SA 4.0",
            "attribution":"This work uses data from CC-CEDICT, made available by MDBG under the Creative Commons Attribution-ShareAlike 4.0 International licence (https://creativecommons.org/licenses/by-sa/4.0/). Changes were made: entries were selected against the HSK 3.0 (2026) word list, merged with band metadata, re-keyed to HanziPath word-reading IDs, and reformatted.",
        }},
        "stats":{"sourceRows":len(hsk3_rows),"uniqueWordReadings":len(hsk30_entries),"entriesWithExamples":example_count,"exampleCoveragePercent":stats["hsk30ExampleCoveragePercent"]},
        "entries":hsk30_entries,
    }
    hsk20_document={
        "schema":"hanzipath/hsk20-catalog/v1","license":"CC BY 4.0",
        "sources":{"hsk20":sources_hsk20},
        "stats":{"sourceRows":hsk20_source_rows,"uniqueWordReadings":len(hsk20_entries)},
        "entries":hsk20_entries,
    }
    translations_document={
        "schema":"hanzipath/ru-uz-translations/v1","license":"CC BY-SA 4.0",
        "sources":{"translations":sources_translations,"reviewFallback":sources_review},
        "stats":{"entries":len(translations),"fromZitouCsv":entries_with_zitou,"fromCandidateFallback":entries_with_old_fallback,"missingFromCombinedCatalog":total_keys-len(translation_keys)},
        "entries":translations,
    }
    hsk20_examples_document={
        "schema":"hanzipath/hsk20-examples/v1","license":"CC BY-SA 4.0",
        "sources":{"examples":sources_hsk30},
        "stats":{"entries":len(hsk20_examples),"sourceWordReadings":len(hsk20_entries),"coveragePercent":round(len(hsk20_examples)/max(1,len(hsk20_entries))*100,2)},
        "entries":sorted(hsk20_examples,key=lambda e:(e["wordKey"])),
    }

    write_json(hsk30_output,hsk30_document)
    write_json(hsk20_output,hsk20_document)
    write_json(hsk20_output.parent/"vocabulary-catalog-hsk20-cedict-overlay.json",hsk20_cedict_document)
    write_json(translations_output,translations_document)
    write_json(hsk20_output.parent/"vocabulary-examples-hsk20.json",hsk20_examples_document)
    copy_source_licenses(marpalo_root,zhongdex_root,hsk30_output.parent/"data-licenses")
    return stats

def main():
    parser=argparse.ArgumentParser()
    parser.add_argument("--marpalo-dir")
    parser.add_argument("--zhongdex-dir")
    parser.add_argument("--cache-dir",default=".cache/vocabulary-sources")
    parser.add_argument("--zitou-csv")
    parser.add_argument("--old-candidates",default="data/source-candidates/vocabulary-review.json")
    parser.add_argument("--hsk30-output",default="public/vocabulary-catalog-hsk30.json")
    parser.add_argument("--hsk20-output",default="public/vocabulary-catalog-hsk20.json")
    parser.add_argument("--translations-output",default="public/vocabulary-translations-ru-uz.json")
    args=parser.parse_args()
    root=Path.cwd()
    cache=root/args.cache_dir
    marpalo=resolve_source_dir(args.marpalo_dir,MARPALO_REPO,MARPALO_SHA,cache)
    zhongdex=resolve_source_dir(args.zhongdex_dir,ZHONGDEX_REPO,ZHONGDEX_SHA,cache)
    zitou_csv=Path(args.zitou_csv).resolve() if args.zitou_csv else root/".cache"/"hsk_uz_ru.csv"
    if not zitou_csv.exists():
        zitou_csv.parent.mkdir(parents=True,exist_ok=True)
        url=f"https://huggingface.co/datasets/{ZITOU_REPO}/resolve/{ZITOU_SHA}/hsk_uz_ru.csv"
        request=urllib.request.Request(url,headers={"User-Agent":"HanziPath-vocabulary-builder"})
        with urllib.request.urlopen(request,timeout=120) as response:
            zitou_csv.write_bytes(response.read())
    stats=build_catalog(marpalo,zhongdex,zitou_csv,root/args.old_candidates,root/args.hsk30_output,root/args.hsk20_output,root/args.translations_output)
    print(json.dumps(stats,ensure_ascii=False,indent=2))

if __name__=="__main__":
    main()

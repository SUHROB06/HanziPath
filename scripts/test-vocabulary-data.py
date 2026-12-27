#!/usr/bin/env python3
"""Structural and attribution checks for generated HanziPath dictionary assets."""
import importlib.util
import json
import importlib.util
from pathlib import Path

BUILDER_SPEC = importlib.util.spec_from_file_location(
    "build_vocabulary_catalog", Path(__file__).with_name("build-vocabulary-catalog.py")
)
BUILDER = importlib.util.module_from_spec(BUILDER_SPEC)
BUILDER_SPEC.loader.exec_module(BUILDER)
assert BUILDER.merge_definition_text(
    "first; embedded semicolon; phrase", ["second meaning", "first; embedded semicolon; phrase"]
) == "first; embedded semicolon; phrase; second meaning"

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"

_spec = importlib.util.spec_from_file_location("vocabulary_builder", ROOT / "scripts" / "build-vocabulary-catalog.py")
_builder = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(_builder)
assert _builder.merge_meanings(["identical; unanimous"], ["identical; unanimous"]) == ["identical; unanimous"]
assert _builder.merge_meanings(["first"], ["second", "first"]) == ["first", "second"]

def load(name):
    path = PUBLIC / name
    assert path.exists(), f"Missing asset: {path}"
    return json.loads(path.read_text(encoding="utf-8"))

hsk30 = load("vocabulary-catalog-hsk30.json")
hsk30_gloss_corrections = load("vocabulary-gloss-corrections-hsk30.json")
hsk30_example_completion = load("vocabulary-examples-hsk30-completion.json")
hsk20 = load("vocabulary-catalog-hsk20.json")
translations = load("vocabulary-translations-ru-uz.json")
hsk20_examples = load("vocabulary-examples-hsk20.json")
hsk20_cedict = load("vocabulary-catalog-hsk20-cedict-overlay.json")

assert hsk30["license"] == "CC BY-SA 4.0"
correction_entries = hsk30_gloss_corrections["entries"]
correction_keys = [entry["wordKey"] for entry in correction_entries]
assert hsk30_gloss_corrections["stats"]["correctedEntries"] == 22
assert hsk30_gloss_corrections["stats"]["recoveredMissingEntries"] == 7
assert hsk30_gloss_corrections["stats"]["totalEntries"] == 29
assert len(correction_entries) == 29 and len(correction_keys) == len(set(correction_keys))
assert set(correction_keys).issubset({entry["wordKey"] for entry in hsk30["entries"]})
assert all(entry.get("en") and entry.get("enStatus") == "source_verified" for entry in correction_entries)
recovered_keys = {entry["wordKey"] for entry in correction_entries if entry.get("definitionSource") == "English Wiktionary contributors"}
assert len(recovered_keys) == 7
assert all(entry.get("dataLicense") == "CC BY-SA 4.0" and entry.get("sourceUrl", "").startswith("https://en.wiktionary.org/wiki/") for entry in correction_entries if entry["wordKey"] in recovered_keys)
assert recovered_keys.issubset({entry["wordKey"] for entry in hsk30["entries"] if not entry.get("en")})
assert hsk30_example_completion["stats"]["addedExamples"] == 12
completed_example_rows = hsk30_example_completion["entries"]
completed_example_keys = [entry["wordKey"] for entry in completed_example_rows]
assert len(completed_example_keys) == len(set(completed_example_keys)) == 12
assert set(completed_example_keys).issubset({entry["wordKey"] for entry in hsk30["entries"]})
assert all(entry.get("example") and entry.get("examplePinyin") and entry.get("exampleEn") and entry.get("exampleSourceId", "").startswith("dex:s:") and entry.get("exampleLicense") == "CC BY-SA 4.0" for entry in completed_example_rows)
assert len([entry for entry in hsk30["entries"] if not entry.get("example")]) == 20
assert len([entry for entry in hsk30["entries"] if not entry.get("example")]) - len(completed_example_rows) == 8
assert hsk20["license"] == "CC BY 4.0"
assert translations["license"] == "CC BY-SA 4.0"
assert hsk20_examples["license"] == "CC BY-SA 4.0"
assert hsk20_cedict["license"] == "CC BY-SA 4.0"
assert "reviewFallback" in translations["sources"]

def validate_entries(name, entries, required_level):
    keys = [entry.get("wordKey") for entry in entries]
    ids = [entry.get("sourceEntryKey") for entry in entries]
    assert all(keys), f"{name}: an entry is missing wordKey"
    assert all(ids), f"{name}: an entry is missing sourceEntryKey"
    assert len(keys) == len(set(keys)), f"{name}: duplicate wordKey values"
    assert len(ids) == len(set(ids)), f"{name}: duplicate sourceEntryKey values"
    for entry in entries:
        assert entry.get("hanzi"), f"{name}: missing hanzi"
        assert entry.get("pinyin"), f"{name}: missing pinyin"
        assert entry.get(required_level) is not None, f"{name}: missing {required_level}"
        assert isinstance(entry.get("partOfSpeech", []), list), f"{name}: POS must be an array"
        assert isinstance(entry.get("sourceIds", []), list), f"{name}: sourceIds must be an array"
        assert isinstance(entry.get("legacyIds", []), list), f"{name}: legacyIds must be an array"

validate_entries("HSK 3.0", hsk30["entries"], "level30")
validate_entries("HSK 2.0", hsk20["entries"], "level20")
validate_entries("HSK 2.0 CC-CEDICT overlay", hsk20_cedict["entries"], "level20")

hsk30_entries = hsk30["entries"]
hsk20_entries = hsk20["entries"]
assert sum(str(entry.get("level30")) == "7" for entry in hsk30_entries) == 5623
assert not any(str(entry.get("level30")) in {"8", "9"} for entry in hsk30_entries), (
    "The pinned HSK 3.0 source encodes the combined 7–9 band as numeric level 7"
)
translation_entries = translations["entries"]
hsk20_example_entries = hsk20_examples["entries"]
hsk20_cedict_entries = hsk20_cedict["entries"]

assert len(hsk30_entries) == hsk30["stats"]["uniqueWordReadings"]
assert len(hsk20_entries) == hsk20["stats"]["uniqueWordReadings"]
assert len({e["wordKey"] for e in hsk30_entries} | {e["wordKey"] for e in hsk20_entries}) == (
    hsk30["stats"]["uniqueWordReadings"]
    + hsk20["stats"]["uniqueWordReadings"]
    - len({e["wordKey"] for e in hsk30_entries} & {e["wordKey"] for e in hsk20_entries})
)

translation_keys = [entry.get("wordKey") for entry in translation_entries]
assert all(translation_keys), "Translation row is missing wordKey"
assert len(translation_keys) == len(set(translation_keys)), "Duplicate translation wordKey"
catalog_keys = {entry["wordKey"] for entry in hsk30_entries} | {entry["wordKey"] for entry in hsk20_entries} | {entry["wordKey"] for entry in hsk20_cedict_entries}
assert set(translation_keys).issubset(catalog_keys), "Translation points to an unknown wordKey"
for entry in translation_entries:
    assert entry.get("ru") or entry.get("uz"), "Empty translation row"
    assert entry.get("translationSource"), "Translation row missing source attribution"
    assert entry.get("translationLicense"), "Translation row missing licence attribution"
    assert entry.get("ruStatus") and entry.get("uzStatus"), "Translation row missing quality status"

for entry in hsk30_entries:
    if entry.get("en"):
        assert entry.get("definitionAttribution"), f"HSK 3.0 gloss missing attribution: {entry['hanzi']}"
    else:
        assert entry.get("enStatus") == "missing_translation", f"Unmarked missing HSK 3.0 gloss: {entry['hanzi']}"
    if entry.get("example"):
        assert entry.get("examplePinyin"), f"Example missing pinyin: {entry['hanzi']}"
        assert entry.get("exampleSourceId"), f"Example missing source ID: {entry['hanzi']}"
        assert entry.get("exampleLicense") == "CC BY-SA 4.0"

for entry in hsk20_entries:
    if entry.get("en"):
        assert entry.get("definitionAttribution"), f"HSK 2.0 gloss missing attribution: {entry['hanzi']}"
        parts = entry["en"].split("; ")
        half = len(parts) // 2
        assert not (len(parts) % 2 == 0 and parts[:half] == parts[half:]), (
            f"HSK 2.0 gloss is duplicated as a whole block: {entry['hanzi']}"
        )

hsk20_source_ids = [source_id for entry in hsk20_entries for source_id in entry.get("sourceIds", [])]
assert all(hsk20_source_ids), "HSK 2.0 entry has an empty source ID"
assert len(hsk20_source_ids) == len(set(hsk20_source_ids)), "Duplicate HSK 2.0 source ID"

hsk20_keys = {entry["wordKey"] for entry in hsk20_entries} | {entry["wordKey"] for entry in hsk20_cedict_entries}
hsk30_keys = {entry["wordKey"] for entry in hsk30_entries}
example_keys = [entry.get("wordKey") for entry in hsk20_example_entries]
assert all(example_keys), "HSK 2.0 example row is missing wordKey"
assert len(example_keys) == len(set(example_keys)), "Duplicate HSK 2.0 example wordKey"
assert set(example_keys).issubset(hsk20_keys), "HSK 2.0 example points to an unknown wordKey"
for entry in hsk20_example_entries:
    assert entry.get("example") and entry.get("examplePinyin") and entry.get("exampleEn")
    assert entry.get("exampleSourceId") and entry.get("exampleLicense") == "CC BY-SA 4.0"


assert hsk20_cedict["stats"]["sourceRowsWithoutOfficialDefinitions"] == 145
assert hsk20_cedict["stats"]["sourceRowsWithCcedictDefinitions"] == 140
assert hsk20_cedict["stats"]["sourceRowsWithoutDefinitions"] == 5
assert hsk20_cedict["stats"]["uniqueCcedictWordReadings"] == 141
assert hsk20_cedict["stats"]["pinyinCorrectionCount"] == 9
assert len(hsk20_cedict_entries) == 150
assert len(hsk20_cedict["overrides"]) == 9
assert len(hsk20_cedict["overrides"]) == len(set(hsk20_cedict["overrides"]))
assert set(hsk20_cedict["overrides"]).issubset({entry["wordKey"] for entry in hsk20_entries})
assert len({entry["wordKey"] for entry in hsk20_cedict_entries}) == len(hsk20_cedict_entries)
assert len({entry["sourceEntryKey"] for entry in hsk20_cedict_entries}) == len(hsk20_cedict_entries)
expected_corrections = {
    "越": "yuè", "忽略": "hūlüè", "乐器": "yuèqì", "拨": "bō",
    "巢穴": "cháoxué", "倔强": "juéjiàng", "掠夺": "lüèduó",
    "岳母": "yuèmǔ", "战略": "zhànlüè",
}
assert {item["hanzi"]: item["to"] for item in hsk20_cedict["pinyinCorrections"]} == expected_corrections
for entry in hsk20_cedict_entries:
    assert entry.get("dataLicense") == "CC BY-SA 4.0"
    assert any(source.get("source") == "CC-CEDICT" and source.get("license") == "CC BY-SA 4.0"
               for source in entry.get("definitionAttribution", [])), f"CC-CEDICT attribution missing: {entry['hanzi']}"
assert {item["hanzi"] for item in hsk20_cedict["unresolved"]} == {
    "打篮球", "踢足球", "弹钢琴", "系领带", "纽扣儿"
}

translation_key_set = set(translation_keys)
hsk20_translation_coverage = len(hsk20_keys & translation_key_set) / len(hsk20_keys)
hsk30_translation_coverage = len(hsk30_keys & translation_key_set) / len(hsk30_keys)
assert hsk30["stats"]["entriesWithExamples"] / len(hsk30_entries) >= 0.99
assert len(hsk20_example_entries) / len(hsk20_entries) >= 0.85
assert len(translation_entries) / len(catalog_keys) >= 0.90
assert hsk20_translation_coverage >= 0.95
assert hsk30_translation_coverage >= 0.65

for relative in [
    "data-attribution.html",
    "data-licenses/zhongdex-data-LICENSE.txt",
    "data-licenses/zhongdex-NOTICE.txt",
    "data-licenses/marpalo-LICENSE.txt",
    "data-licenses/marpalo-NOTICE.md",
]:
    assert (PUBLIC / relative).exists(), f"Missing attribution or licence file: {relative}"

print("Dictionary asset checks passed.")
print(f"HSK 3.0: {len(hsk30_entries):,} unique readings; {hsk30['stats']['entriesWithExamples']:,} examples.")
print(f"HSK 2.0: {len(hsk20_entries):,} official-gloss readings; {len(hsk20_example_entries):,} examples ({len(hsk20_example_entries)/len(hsk20_entries)*100:.1f}%).")
print(f"HSK 2.0 CC-CEDICT overlay: {len(hsk20_cedict_entries):,} entries; {len(hsk20_cedict['overrides']):,} source-backed pinyin corrections; {len(hsk20_cedict['unresolved']):,} entries still lack definitions.")
print(f"Combined: {len(catalog_keys):,} unique readings.")
print(f"RU/UZ translations: {len(translation_entries):,} ({len(translation_entries)/len(catalog_keys)*100:.1f}% overall; {hsk20_translation_coverage*100:.1f}% HSK 2.0; {hsk30_translation_coverage*100:.1f}% HSK 3.0).")

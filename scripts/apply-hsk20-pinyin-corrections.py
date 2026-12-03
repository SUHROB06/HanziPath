#!/usr/bin/env python3
"""Apply the five source-verified HSK 2.0 Pinyin fixes to generated assets."""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
CORRECTIONS = {
    "5682": {"hanzi": "越", "old": ("è", "e4"), "new": ("yuè", "yue4")},
    "5743": {"hanzi": "乐器", "old": ("èqì", "e4qi4"), "new": ("yuèqì", "yue4qi4")},
    "5755": {"hanzi": "拨", "old": ("bá", "ba2"), "new": ("bō", "bo1")},
    "5786": {"hanzi": "倔强", "old": ("éjiàng", "e2jiang4"), "new": ("juéjiàng", "jue2jiang4")},
    "5859": {"hanzi": "岳母", "old": ("èmǔ", "e4mu3"), "new": ("yuèmǔ", "yue4mu3")},
}


def load(name):
    path = PUBLIC / name
    return json.loads(path.read_text(encoding="utf-8"))


def write(name, payload):
    (PUBLIC / name).write_text(
        json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + "\n",
        encoding="utf-8",
    )


catalog = load("vocabulary-catalog-hsk20.json")
translations = load("vocabulary-translations-ru-uz.json")
corrected = 0
for source_id, fix in CORRECTIONS.items():
    rows = [row for row in catalog["entries"] if source_id in row.get("sourceIds", [])]
    if len(rows) != 1 or rows[0].get("hanzi") != fix["hanzi"]:
        raise SystemExit(f"Expected exactly one HSK 2.0 row for source ID {source_id}")
    row = rows[0]
    old_pinyin, old_num = fix["old"]
    new_pinyin, new_num = fix["new"]
    if (row.get("pinyin"), row.get("pinyinNum")) == (new_pinyin, new_num):
        continue
    if (row.get("pinyin"), row.get("pinyinNum")) != (old_pinyin, old_num):
        raise SystemExit(f"Unexpected current Pinyin for {fix['hanzi']}: {row.get('pinyin')}/{row.get('pinyinNum')}")
    row["pinyin"] = new_pinyin
    row["pinyinNum"] = new_num
    row["wordKey"] = f"{fix['hanzi']}|{new_num}"
    row["sourceEntryKey"] = f"hsk20:{fix['hanzi']}:{new_num}"
    corrected += 1

removed = 0
for source_id, fix in CORRECTIONS.items():
    old_key = f"{fix['hanzi']}|{fix['old'][1]}"
    new_key = f"{fix['hanzi']}|{fix['new'][1]}"
    old_rows = [row for row in translations["entries"] if row.get("wordKey") == old_key]
    new_rows = [row for row in translations["entries"] if row.get("wordKey") == new_key]
    if not old_rows:
        continue
    if len(old_rows) != 1 or len(new_rows) != 1:
        raise SystemExit(f"Expected one old and one retained RU/UZ translation for {fix['hanzi']}")
    def comparable(row):
        return {key: value for key, value in row.items() if key not in {"wordKey", "pinyinNum"}}
    if comparable(old_rows[0]) != comparable(new_rows[0]):
        raise SystemExit(f"RU/UZ content differs between old and corrected keys for {fix['hanzi']}")
    translations["entries"].remove(old_rows[0])
    if "Zitou" in str(old_rows[0].get("translationSource", "")):
        translations["stats"]["fromZitouCsv"] -= 1
    else:
        translations["stats"]["fromCandidateFallback"] -= 1
    removed += 1

translations["stats"]["entries"] = len(translations["entries"])
if len(catalog["entries"]) != catalog["stats"]["uniqueWordReadings"]:
    raise SystemExit("HSK 2.0 catalog count changed unexpectedly")
if translations["stats"]["entries"] != len(translations["entries"]):
    raise SystemExit("Translation statistics do not match row count")

write("vocabulary-catalog-hsk20.json", catalog)
write("vocabulary-translations-ru-uz.json", translations)
print(f"HSK 2.0 Pinyin rows corrected: {corrected}; identical obsolete RU/UZ key rows removed: {removed}.")

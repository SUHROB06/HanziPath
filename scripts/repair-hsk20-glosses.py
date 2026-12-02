#!/usr/bin/env python3
"""Repair exact repeated-whole-gloss blocks in the generated HSK 2.0 catalog."""
import json
from pathlib import Path
path=Path("public/vocabulary-catalog-hsk20.json")
doc=json.loads(path.read_text(encoding="utf-8"))
fixed=[]
for entry in doc.get("entries",[]):
    parts=entry.get("en","").split("; ")
    half=len(parts)//2
    if parts and len(parts)%2==0 and parts[:half]==parts[half:]:
        entry["en"]="; ".join(parts[:half])
        fixed.append(entry.get("wordKey",""))
if len(fixed)!=103:
    raise SystemExit(f"Expected 103 audited duplicate gloss blocks, found {len(fixed)}; refusing to rewrite catalog.")
path.write_text(json.dumps(doc,ensure_ascii=False,separators=(",",":"))+"\n",encoding="utf-8")
print(f"Repaired {len(fixed)} exact repeated-whole-gloss blocks.")

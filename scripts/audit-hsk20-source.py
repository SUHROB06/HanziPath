#!/usr/bin/env python3
"""Compare the generated HSK 2.0 catalog with a Marpalo source checkout."""
import argparse, importlib.util, json
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('builder',ROOT/'scripts'/'build-vocabulary-catalog.py')
builder=importlib.util.module_from_spec(spec);spec.loader.exec_module(builder)
def main():
 p=argparse.ArgumentParser();p.add_argument('source_dir');p.add_argument('--catalog',default=str(ROOT/'public'/'vocabulary-catalog-hsk20.json'));a=p.parse_args()
 files=sorted((Path(a.source_dir)/'data').glob('hsk20-words-*.json'))
 if not files:p.error('No HSK 2.0 source files found')
 item_rows=0;definition_rows=0;ids=set();bykey={};repeated_definitions=0
 for f in files:
  data=json.loads(f.read_text(encoding='utf-8'));items=data.get('items',[]);item_rows+=len(items)
  for item in items:
   word=builder.clean_word(item.get('word',''));level=(item.get('hsk20') or {}).get('level')
   for d in item.get('official_definitions',[]):
    definition_rows+=1
    py=d.get('pinyin','');num=d.get('pinyin_num','')
    if not word or not py:continue
    sid=str(item.get('id',''))
    if sid in ids:repeated_definitions+=1
    if sid:ids.add(sid)
    key=f'{word}|{builder.norm_pinyin_num(num) or builder.norm_pinyin(py)}'
    x=bykey.setdefault(key,{'num':num,'levels':set(),'meanings':[]})
    if level is not None:x['levels'].add(level)
    x['meanings'].extend(builder.unique_text(d.get('meanings',[])))
 doc=json.loads(Path(a.catalog).read_text(encoding='utf-8'));entries=doc['entries'];catalog_ids=[str(i) for e in entries for i in e.get('sourceIds',[])];idset=set(catalog_ids);by_catalog={e['wordKey']:e for e in entries}
 missing=ids-idset;extra=idset-ids;level=[];pinyin=[];gloss=[]
 for key,x in bykey.items():
  e=by_catalog.get(key)
  if not e:continue
  if not x['levels'].issubset(set(e.get('level20Memberships',[]))):level.append(key)
  if x['num'] and x['num']!=e.get('pinyinNum'):pinyin.append(key)
  if '; '.join(builder.unique_text(x['meanings']))!=e.get('en',''):gloss.append(key)
 result={'source_item_rows':item_rows,'source_definition_rows':definition_rows,'source_unique_ids':len(ids),'catalog_entries':len(entries),'catalog_unique_source_ids':len(idset),'matched_ids':len(ids&idset),'missing_ids':len(missing),'extra_ids':len(extra),'repeated_definition_rows_for_existing_source_ids':repeated_definitions,'duplicate_catalog_ids':len(catalog_ids)-len(idset),'level_mismatches':len(level),'pinyin_mismatches':len(pinyin),'gloss_mismatches':len(gloss),'samples':{'missing_ids':sorted(missing)[:10],'extra_ids':sorted(extra)[:10],'level':level[:10],'pinyin':pinyin[:10],'gloss':gloss[:10]}}
 print(json.dumps(result,ensure_ascii=False,indent=2));return int(any((missing,extra,len(catalog_ids)-len(idset),level,pinyin,gloss)))
if __name__=='__main__':raise SystemExit(main())

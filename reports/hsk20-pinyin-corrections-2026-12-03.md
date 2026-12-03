# HSK 2.0 confirmed Pinyin corrections — 2026-12-03

## Scope and safety

- Isolated correction set for the HSK 2.0 catalog generated from Marpalo HSK Vocabulary Dataset, pinned at `c24f2d32b6d03a39423eae871d3197df0df1edc8`.
- Corrections are keyed by exact Marpalo source IDs, not Hanzi-only matching.
- HSK 2.0 membership, levels, English glosses, examples, lesson assignment, UI, Supabase data/schema, and Production are not changed.
- RU/UZ text, attribution, license, and verification statuses are preserved. Five duplicate translation rows attached to malformed Pinyin keys are removed only because each has an identical retained row under the corrected canonical key.
- No Supabase write was performed.

## Confirmed corrections

| Marpalo source ID | Hanzi | Previous Pinyin | Correct Pinyin | Correct numeric key |
|---:|---|---|---|---|
| 5682 | 越 | è | yuè | yue4 |
| 5743 | 乐器 | èqì | yuèqì | yue4qi4 |
| 5755 | 拨 | bá | bō | bo1 |
| 5786 | 倔强 | éjiàng | juéjiàng | jue2jiang4 |
| 5859 | 岳母 | èmǔ | yuèmǔ | yue4mu3 |

## Evidence

- Official Ministry of Education dictionary: 越 → yuè: https://dict.revised.moe.edu.tw/dictView.jsp?ID=11757
- Official Ministry of Education dictionary: 樂器 → yuè qì: https://dict.revised.moe.edu.tw/dictView.jsp?ID=164779
- Official Ministry of Education dictionary: 撥 (simplified 拨) → bō: https://dict.revised.moe.edu.tw/dictView.jsp?ID=41
- Official Ministry of Education concise dictionary: 倔強 → jué jiàng: https://dict.concised.moe.edu.tw/dictView.jsp?ID=24118
- Official Ministry of Education dictionary: 岳母 → yuè mǔ: https://dict.revised.moe.edu.tw/dictView.jsp?ID=164697
- Independent HSK 3.0 catalog entries already contain the same five readings and numeric keys; no HSK 3.0 entries are modified.

## RU/UZ translation handling

- Translation text, source attribution, license, and verification statuses are unchanged.
- Five obsolete translation rows were removed after exact comparison confirmed that all remaining fields match the retained row for the corrected key:
  - `越|e4` → `越|yue4`
  - `乐器|e4qi4` → `乐器|yue4qi4`
  - `拨|ba2` → `拨|bo1`
  - `倔强|e2jiang4` → `倔强|jue2jiang4`
  - `岳母|e4mu3` → `岳母|yue4mu3`
- No translation was promoted to verified.

## Deliberately unresolved

- 谁: shéi/shuí are accepted variants.
- 血: xiě/xuè depend on colloquial/literary use.
- 泄露: xièlù/xièlòu are documented variants.
- 琢磨: reading depends on sense; Marpalo's gloss matches zhuómó.
- 巢穴: sources disagree on the second syllable; no change made.
- HearMandarin-only candidates and membership-level differences remain unverified; no new membership rows were added.

## Completeness

The pinned Marpalo audit remains unchanged: 4,855 unique source IDs, 4,850 unique word-reading entries, zero missing source IDs, zero extra IDs, and zero duplicate catalog IDs. The five corrections alter reading metadata/keys only; they do not add or remove HSK 2.0 membership.

## Validation

The vocabulary test now asserts all five source-ID-scoped readings and their existing RU/UZ keys. GitHub Actions runs:
- `npm run test:learning`
- `npm run test:vocabulary`
- `npm run build` (TypeScript `tsc -b` and Vite build)

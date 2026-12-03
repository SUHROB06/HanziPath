# HSK 3.0 content completion — 2026-12-03

Repository: `SUHROB06/HanziPath`
Base branch: `fix/hsk30-verified-data-2026-12-03`
Base commit: `b2011a3944da23909fafa0ff644fb663bbdd8be9`
Working branch: `fix/hsk30-content-completion-2026-12-03`

## Completed, source-backed changes

- Restored **5** of the 26 missing English definitions from English Wiktionary under CC BY-SA 4.0: 不一会儿, 不肯, 公益性, 城里, 眼里. Per-entry source page URLs, source attribution and licence metadata are retained in the correction overlay.
- Added **12** authentic Zhongdex/SayMei sentence-corpus examples where the exact target word appears in the source token list. Each retains the upstream sentence ID, sentence pinyin, English translation, source attribution and CC BY-SA 4.0 licence. All remain marked `source_curated_unverified`.
- Effective example coverage rises from 10,999/11,019 (99.82%) to **11,011/11,019 (99.93%)**. **8** records still lack source-matched examples.
- **0** RU/UZ translations changed. The 671 missing RU/UZ readings are absent from both the pinned Zitou translation snapshot and the existing 11,147-entry review fallback. The Zitou publisher describes its translations as AI-assisted and progressively reviewed; existing translation quality statuses were not promoted. No translations were invented.
- **21** English definitions remain missing. The pinned Zhongdex source also has no definitions for these 26 entries; only five exact entries had a suitable CC BY-SA 4.0 supplementary source in this pass. The remaining 21 were not guessed or fabricated.
- Pinyin, tones, HSK membership and lesson assignments were not changed. Existing pinyin/tones and course-stage corrections remain covered by the previous audit and PR #24 tests.

## Example records attached

- `不予|bu4yu3` — `dex:s:0ab77093ee2a`
- `不肯|bu4ken3` — `dex:s:01d251121784`
- `不难|bu4nan2` — `dex:s:404e1457e208`
- `交代|jiao1dai4` — `dex:s:0cc3ad2d7bf9`
- `定为|ding4wei2` — `dex:s:3cb5858c7d92`
- `广|guang3` — `dex:s:2be47ae96b82`
- `怀着|huai2zhe5` — `dex:s:1da81a2e691c`
- `暗|an4` — `dex:s:e284a1c209c6`
- `致力于|zhi4li4yu2` — `dex:s:01267221ee31`
- `趁着|chen4zhe5` — `dex:s:4e2e5b863321`
- `里|li3` — `dex:s:0d885021034c`
- `飞往|fei1wang3` — `dex:s:64e977f4eb39`

## Validation changes

- Tests assert five Wiktionary-sourced glosses, source URLs, attribution and licence.
- Tests assert twelve unique example records, valid target word keys, source sentence IDs, pinyin, English translation and licence.
- Tests assert 20 missing examples in the base catalog minus 12 overlay additions = 8 remaining.
- Existing full-catalog uniqueness, level membership, translation schema, source attribution, pinyin presence, HSK 7–9 distribution and learning regression checks remain in the CI suite.

## Safety

- This is a separate branch stacked on PR #24's head; PR #24 itself is untouched.
- No main changes, merge, Production deployment, Supabase schema or data changes.
- PRs #19, #20 and #21 are untouched.

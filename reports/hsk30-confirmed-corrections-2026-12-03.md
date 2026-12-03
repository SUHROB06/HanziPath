# HSK 3.0 confirmed corrections — 2026-12-03

Repository: `SUHROB06/HanziPath`  
Base: `main` at `0f26ff999ac8bc79c95e0a929a09b219435b63d6`  
Branch: `fix/hsk30-verified-data-2026-12-03`

## Confirmed changes

1. **Advanced HSK 7–9 lesson assignment**
   - The pinned HSK 3.0 source stores the combined advanced band as numeric `level30: 7`.
   - The application previously searched for the string `7-9`, so the 5,623 official advanced-band readings were not assigned to course levels 7, 8 and 9.
   - Added a deterministic, sorted split across the three in-house course stages: 1,875 / 1,874 / 1,874 official readings. Existing authored lesson vocabulary remains additive.
   - Added regression tests for complete coverage, no duplicates, and unchanged exact matching for levels 1–6.

2. **English definition merge**
   - Fixed the HSK 3.0 builder to merge complete source definition strings as values. Semicolons inside an individual CC-CEDICT gloss are no longer treated as delimiters between separate gloss records.
   - Added a regression test for embedded semicolons.
   - Compared all 11,019 catalog readings with the pinned Zhongdex source snapshot. Exactly 22 existing English glosses differed due to duplicate-merge corruption; added a small source-attributed correction overlay and applied it when the app loads the vocabulary dataset.
   - Corrected entries: 会、 关、 分、 则、 别、 多、 好、 对、 成年、 才、 打、 把、 报、 本、 盘、 省、 码、 等、 节、 要、 过去、 那.

## Deliberately unchanged

- 671 HSK 3.0 readings still have no RU/UZ translation in the available licensed sources. No translations were invented.
- 10,348 available RU/UZ translation sets remain marked unverified; no verification status was promoted.
- 20 readings have no source-matched example in the pinned sentence corpus; no examples were fabricated.
- Pinyin/tones and word-reading matching showed no confirmed mismatches in the completed audit; no speculative changes were made.
- 10 alternate-spelling cases and 4 numeric-suffix cases remain unchanged pending stronger evidence.

## Validation added

- HSK 7–9 source-band count assertion (5,623).
- Deterministic distribution regression tests (all 5,623 assigned exactly once).
- HSK 3.0 gloss merge regression test.
- Correction overlay integrity checks (22 unique keys, all present in the catalog).
- Pull-request CI now runs `npm run test:learning`, `python -m py_compile scripts/build-vocabulary-catalog.py`, `npm run test:vocabulary`, and `npm run build` (`tsc -b && vite build`).

No Supabase schema/data, Production, main, or existing HSK 2.0 pull request was changed. No pull request is merged.

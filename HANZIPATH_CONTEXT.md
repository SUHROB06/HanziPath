# HanziPath — Project Context

Last updated: 2026-12-02

## Repository
- GitHub: https://github.com/SUHROB06/HanziPath
- Default branch: `main`
- Default branch HEAD at context restoration: `0f26ff999ac8bc79c95e0a929a09b219435b63d6`
- Stack: React + TypeScript + Vite; Supabase integration; Vercel hosting.
- Production URL previously used by the project: https://hanzipath.vercel.app

## Product direction and non-negotiable constraints
HanziPath supports HSK 2.0 and HSK 3.0 with Russian, English, and Uzbek localization.
Preserve existing design, architecture, navigation, curriculum, and all features. No redesign or broad structural changes without explicit approval.
User rules: inspect before changing; use a dedicated branch; create a backup before substantial changes; preserve features; run TypeScript, tests, build, and Actions; verify with Vercel Preview; never merge or deploy Production without separate explicit approval; update this file after meaningful work.

## Current repository state (2026-12-02)
- Latest main HEAD observed: `0f26ff999ac8bc79c95e0a929a09b219435b63d6` ("Keep guest learning progress separate from accounts").
- Previous main commit: `946b36eb930e83eb5ff3fe08ade4565127457ebf` ("Harden learning progress snapshot validation").
- Workflows: `.github/workflows/quality-checks.yml`, `.github/workflows/build-vocabulary-data.yml`.
- Earlier work includes learning progress isolation/validation, HSK exam quality, profile and exam history, dictionary search, personal flashcards, and vocabulary data.

## Active unfinished work — PR #19
- PR: https://github.com/SUHROB06/HanziPath/pull/19
- Title: **Fix lesson vocabulary block sizing**
- State: OPEN, unmerged; base `main`; head `quality/lesson-word-chunking`.
- Head SHA: `02effb4fa4421d028d781ad88c326236643bfd24`; base SHA: `0f26ff999ac8bc79c95e0a929a09b219435b63d6`.
- Six commits; three files changed; +60/-8.
- Files: `scripts/test-learning.mjs`, `src/App.tsx`, `src/data/lessonUnits.ts`.
- Purpose: extract balanced lesson word chunking; prefer 15–25 new words; keep 26–30 in one lesson rather than splitting into two underfilled lessons; preserve order and all words; cap blocks at 30; exclude `membershipStatus === 'unverified'` from official course membership.
- No database/Supabase changes, UI redesign, or architecture changes.

## PR #19 detailed review (2026-12-02)
### GitHub state
- PR remains OPEN, unmerged, mergeable=true; no requested reviewers.
- No submitted formal PR reviews and no inline review comments were present. The only conversation comment was Vercel bot's deployment notification.
- PR head SHA remained `02effb4fa4421d028d781ad88c326236643bfd24`.

### Code review observations
- `splitLessonWords` returns no chunks for an empty pool; preserves input order and item identity; does not mutate input; uses balanced chunk sizes.
- Pools up to 30 remain one lesson. For 31+ words, the algorithm uses `ceil(length / 25)` balanced chunks; tested boundary examples satisfy 15–25 words per chunk, with no chunk over 30.
- `wordsForCourseLevel` excludes entries whose membership status is exactly `unverified`. The catalog builder tags generated HSK 2.0 and HSK 3.0 membership as `source_verified`.
- `isCourseMembershipEligible(undefined)` deliberately returns true for legacy entries without a status field. This is a compatibility choice, not a strict allow-list. Revisit only if the product requirement changes to reject unknown/missing statuses.
- Authored lesson vocabulary is handled in a separate `authoredPool`, not governed by the catalog membership predicate; it originates from the existing authored curriculum dataset.
- No migrations, Supabase writes, UI redesign, or architecture changes are in the PR.

### GitHub Actions validation
- Run: https://github.com/SUHROB06/HanziPath/actions/runs/46846311227 (run #113).
- Workflow: **HanziPath quality checks**; completed SUCCESS; job `verify` SUCCESS.
- CI checked the PR merge ref at merge commit `b4f34fc70ec94bdc622d6992ebe3d0b7c1659bd3` (PR head merged into reviewed base).
- `npm run test:learning` passed. Log confirms learning logic, lesson-card uniqueness, HSK formats, listening bank, and dictionary tests passed. Dictionary audit: 11,147 rows, 11,105 unique entries, 42 duplicates collapsed; no missing hanzi, pinyin, Russian, English, or Uzbek values.
- `npm run build` runs `tsc -b && vite build`; completed successfully, so TypeScript project build and Vite production bundle passed.
- Non-blocking warnings: Node.js 20 deprecation from Actions runner/action compatibility; `punycode` deprecation. No failures observed.

### Vercel Preview build validation
- Deployment: https://hanzi-path-dhb5e80qf-hanzi-path.vercel.app
- Stable branch alias: https://hanzi-path-git-quality-lesson-word-chunking-hanzi-path.vercel.app
- Inspector: https://vercel.com/hanzi-path/hanzi-path/DarAhRpzuAGwgMj2fVFkPPA1ekgA
- Deployment ID: `dpl_DarAhRpzuAGwgMj2fVFkPPA1ekgA`; state READY; target preview; branch and commit match PR head.
- Build logs: Vite transformed 1,636 modules; completed in 3.00 seconds; deployment completed.
- Non-blocking bundle warning: `dist/assets/index-BzA7p4xS.js` is 746.31 kB minified (234.22 kB gzip), above Vite's 500 kB advisory threshold. No evidence this warning was introduced by this small PR. Keep code-splitting investigation separate.
- Other non-blocking notices: npm `cache-dir` unknown environment config and esbuild install-script approval notice.

### Manual browser testing of Vercel Preview (2026-12-02)
- Tested the stable Preview branch alias with Chromium/Playwright at desktop viewport 1365×900 and mobile viewport 390×844 (iPhone-sized viewport). No repository files, PR code, Supabase data, Vercel settings, aliases, or Production deployments were changed.
- Both HSK 2.0 and HSK 3.0 course selectors responded. The lessons section opened, and the first visible lesson in each course opened:
  - HSK 2.0: **Первое знакомство**.
  - HSK 3.0: **Знакомство в новой группе · часть 1**.
- The rendered lesson cards exposed 22 visible “new words” blocks in the tested lesson views: 4 blocks with 24 words and 18 blocks with 25 words. All those observed blocks are within the requested 15–25 range.
- The manual browser pass did not establish a complete, cross-catalog word-by-word duplicate/missing-word audit. Existing CI tests do pass lesson-card uniqueness, order/count preservation, and dictionary integrity checks; the live catalog warning below prevents certifying the entire runtime dataset.
- Lesson open controls and course switching worked. A complete sequential next/previous navigation audit across every lesson was not completed.
- Progress persistence was verified in isolated anonymous browser contexts: marking one HSK 2.0 lesson and one HSK 3.0 lesson complete persisted across a page reload and re-opening the lessons view. UI counters showed `1/7 пройдено` for the tested HSK 2.0 group and `1/21 пройдено` for the tested HSK 3.0 group. The guest completion IDs remained in localStorage (`hanzipath.completedLessons`). This did not touch a signed-in user's account or production data.
- At mobile width 390 px, `document.documentElement.scrollWidth` and `document.body.scrollWidth` both measured 390 px; no horizontal overflow was observed. This was a responsive-width smoke test, not a full physical-device/touch QA pass.
- Browser Console reported a client-side error on both course views:
  `Vocabulary catalog loading failed: The vocabulary query returned an incomplete or changing page; results may not be safely represented.`
  The error points into the deployed bundle at `assets/index-BzA7p4xS.js:742:70268`.
- During the same browser runs, no failed network requests and no HTTP responses >=400 were recorded. Vercel Preview runtime logs queried for the 30 minutes covering the test returned no warning/error/fatal records. The browser-side Console error is therefore not represented in those server runtime logs.
- This is a real Preview defect and leaves complete catalog coverage and live duplicate/missing-word validation unverified. Recommended investigation: inspect the Supabase vocabulary query's deterministic ordering and pagination boundaries/cursor handling, and whether the source set can change while pages are fetched. Preserve the completeness guard; do not disable it merely to suppress the error. Add a regression test that reproduces incomplete/changing pagination and verifies safe recovery or a clear error state.
- Progress was tested only in isolated guest browser storage. Signed-in cross-device/account synchronization was not tested.

### Current decision
- PR #19 remains OPEN, unmerged, mergeable=true. No merge was performed.
- Preview deployment remains READY on the PR head commit. No Production deployment or promotion was performed.
- Manual QA is **partially passed but not release-ready** because of the browser Console catalog pagination error and incomplete full-catalog word audit.

## Immediate next action
1. Diagnose and fix the Preview vocabulary pagination error on a dedicated branch after user approval; inspect stable sort keys, cursor/page boundaries, and source-set consistency without weakening the completeness guard.
2. After a fix, deploy a new Preview and repeat both course flows, the full 15–25 word distribution check, cross-lesson duplicate/missing-word audit, sequential lesson navigation, refresh persistence, mobile interaction, and Console/Network checks.
3. Review the 746.31 kB JS chunk warning separately; do not broaden PR #19 without approval.
4. Only after user review and explicit authorization may PR #19 be merged. Do not merge automatically or promote any deployment to Production.


## Vocabulary pagination fix — PR #20 (2026-12-02)
- Root cause reproduced against the live Preview Supabase endpoint: PostgREST exact count is evaluated after all filters, including the keyset cursor. The first page reported `Content-Range: 0-499/11000`; the next request with `id > cursor` correctly reported `0-499/10500`. The old paginator incorrectly expected the first count to remain constant and raised `INCOMPLETE_PAGINATED_RESULT`.
- Backup branch created from main before repair: `backup/pre-pagination-fix-2026-12-02`.
- Dedicated repair branch: `fix/vocabulary-keyset-pagination`, based directly on main SHA `0f26ff999ac8bc79c95e0a929a09b219435b63d6`. PR #19 was not modified.
- New draft PR: https://github.com/SUHROB06/HanziPath/pull/20 — **Fix Supabase vocabulary keyset pagination counts**.
- Implementation: isolated pure pagination helper in `src/data/keysetPagination.ts`; it compares each cursor-filtered count against the expected remaining row count, preserves the incomplete-page guard, validates exact page sizes, duplicate IDs and strictly advancing IDs, and propagates backend/network failures as errors. Existing repository exports, app UI and schema are unchanged.
- Regression tests added in `scripts/test-vocabulary-pagination.mjs` and wired into package script `test:pagination` and GitHub Actions. Cases cover multi-page data, 500-row exact boundary, short final page, empty results, count drift, short/incomplete pages, duplicate IDs within/across pages, out-of-order IDs, missing exact count, backend errors, network exceptions and invalid page size.
- GitHub Actions run #114: https://github.com/SUHROB06/HanziPath/actions/runs/46854764027 — SUCCESS. Install, existing learning/dictionary tests, new pagination tests, and `npm run build` (TypeScript + Vite) all passed.
- Vercel Preview for branch commit `4dfc476e56b6621692e1aa5b08316df641dbed35`: READY. URL: https://hanzi-path-git-fix-vocabulary-keyset-pagination-hanzi-path.vercel.app. Alias: https://hanzi-path-git-fix-vocabulary-keyset-pagination-hanzi-path.vercel.app.
- Browser runtime check on the Preview loaded 22 sequential pages of the HSK 3.0 standard-membership status query: 11,000 rows, 11,000 unique IDs, 0 duplicates; remaining counts decreased correctly from 11,000 to 500. Browser Console errors: 0; failed requests: 0; HTTP errors: 0; catalog error banner absent.
- Important data-readiness finding: all 11,000 membership rows observed in this HSK 3.0 status query had `verification_status = 'unverified'`. Therefore the UI correctly does not load them into the approved vocabulary catalog; this runtime test validates complete membership-status pagination, not a 11,000-row verified vocabulary-details download. Verified item detail pagination is covered by the same helper and automated boundary tests, but a live verified-membership details run is not possible with the observed dataset until approved memberships exist.
- No Supabase schema or data changes, no PR #19 changes, no main merge, and no Production deployment. PR #20 remains draft/open pending user review.

- Final follow-up commit `3dbbbfba2d5138626d8a9895a4a34c3e91925ff4` preserves the original private `fetchAllPages` helper in `vocabularyRepository.ts` as a wrapper around the tested implementation; existing repository function signatures and exports remain unchanged.
- Final head CI run #115: https://github.com/SUHROB06/HanziPath/actions/runs/46856339108 — SUCCESS for learning/dictionary tests, pagination regression tests, TypeScript, and Vite build.
- Final Preview deployment for that head: `dpl_3X8Zb5hnaXxydWn62VjgqkhnkqtQ`, READY; branch alias https://hanzi-path-git-fix-vocabulary-keyset-pagination-hanzi-path.vercel.app.
- Repeated browser smoke test on the final branch alias confirmed the same 22-page, 11,000-row HSK 3.0 membership status query, 11,000 unique IDs, zero duplicates, zero browser Console errors, zero failed requests, zero HTTP errors, and no catalog error banner.


## Context restoration and backup
- `HANZIPATH_CONTEXT.md` was absent from root on `main` and active PR branch at initial inspection (404).
- Restored on branch `docs/restore-hanzipath-context`; initial restoration commit: `7f6f32c50979af95658028f31e2cd2cf46e95915`.
- Review findings recorded in documentation commit: `a7f91a034a994763659c4fde3cc93f01eacefb82`.
- Pre-change backup reference: `backup/pre-context-sync-2026-12-02`.
- PR #19 code was not changed during this review. Documentation branch has not been merged into `main`.


## HSK 2.0 source audit and gloss correction (2026-12-02)

- A separate branch was created: `fix/hsk20-gloss-dedup-audit`; draft PR #21: https://github.com/SUHROB06/HanziPath/pull/21. It is based on `main` and does not change PR #19 or PR #20.
- Root cause in `scripts/build-vocabulary-catalog.py`: the HSK 2.0 merge logic split already-rendered gloss text on `; `. Some official gloss entries themselves contain semicolons, so a repeated complete gloss could be split into fragments and appended again. The builder now retains the original meaning strings as a temporary list, deduplicates whole strings, and serializes only after all definitions are merged.
- Corrected 103 exact repeated-whole-gloss blocks in `public/vocabulary-catalog-hsk20.json`; source audit after correction reports 0 gloss mismatches.
- Pinned Marpalo source audit: 5,000 source rows; 4,855 unique source IDs; 4,850 unique word-reading catalog entries; all 4,855 source IDs match exactly; 0 missing IDs; 0 extra IDs; 0 level mismatches; 0 pinyin mismatches; 0 gloss mismatches after correction. The 153 repeated appearances of source IDs in definition rows are expected multiple definitions for the same source item; catalog source IDs remain unique.
- HSK 2.0 examples: 4,305 / 4,850 (88.8%); 545 entries have no example in the separate example asset. This is coverage, not a claim that the remaining entries are incorrect.
- RU/UZ translation assets cover all 4,850 HSK 2.0 entries, but the existing statuses remain unverified/AI-assisted; no automatic verification-status promotion was performed.
- Added `scripts/audit-hsk20-source.py` for repeatable comparison against a local Marpalo checkout. Local command `python scripts/audit-hsk20-source.py /path/to/marpalo-hsk20` passed after the correction.
- PR #21 CI run #116: https://github.com/SUHROB06/HanziPath/actions/runs/46862515151 — SUCCESS. Learning/dictionary tests, TypeScript, and Vite build passed. Vite retains its existing advisory large-chunk warning; no application TypeScript or UI changes were made.
- Vercel reported a successful Preview status for PR #21 commit `bdfbfffe7454a2171271bbdc04521a9425a09377`; no Production deployment was made.
- Live Supabase HSK 2.0 membership audit on the PR #20 Preview: 5,000 membership rows, all 5,000 `source_entry_key` values use legacy `review-row-*` identifiers (0 canonical catalog keys), all 5,000 have `verification_status = unverified`. Level counts: 150 / 150 / 300 / 600 / 1,300 / 2,500. This is a separate data-reconciliation issue; no Supabase data or schema was changed. Do not equate complete pagination with verified catalog membership.
- A preliminary pair-normalization comparison produced inconsistent 12-missing / 157-extra counts because the legacy key mapping and pinyin normalization need a stronger canonical crosswalk. Do not repeat those counts as definitive until an ID/word/reading reconciliation is completed.
- PR #21 remains draft/open and unmerged. PR #19 and PR #20 remain open/unmerged. No Production deployment or Supabase write occurred.

- Final PR #21 head after removing the temporary one-time repair workflow/helper: `2fe9ead1db1ffa90fff13e0f41687b2fca956e04`. Final head CI run #118: https://github.com/SUHROB06/HanziPath/actions/runs/46862702771 — SUCCESS for learning/dictionary tests, TypeScript, and Vite build. Vercel Preview status for the final head: SUCCESS (deployment inspector: https://vercel.com/hanzi-path/hanzi-path/7oniNWWDnELD2RQHJGXHtWmQGKiN).
- Final catalog check on PR #21 branch: 4,850 entries; 0 repeated-whole-gloss blocks.

- Follow-up review on 2026-12-02 confirmed the builder correction is scoped to HSK 2.0: the temporary whole-gloss accumulator is used only for HSK 2.0; HSK 3.0 merge behavior remains unchanged. Final PR #21 head: `c0270153afbc69beb0bac640c1f42f691aa7197c`; CI run #119 SUCCESS; Preview alias https://hanzi-path-git-fix-hsk20-gloss-dedup-audit-hanzi-path.vercel.app. A direct Preview fetch returned HTTP 200, 4,850 entries, 4,850 unique word keys, 4,855 unique source IDs, and zero repeated whole-gloss blocks.

## 2026-12-03 — HSK 2.0 candidate crosswalk (read-only)
- Added report on branch audit/hsk20-candidate-crosswalk-2026-12-03: reports/hsk20-candidate-crosswalk-2026-12-03.md.
- Compared active HanziPath-Test Supabase project (qnwdspjwecrgjucvyqew) with HSK 2.0 catalog at c0270153afbc69beb0bac640c1f42f691aa7197c.
- Read-only results: 5000 candidate memberships, 4843 direct legacy-key matches, 157 without direct key mapping, 4830 direct matches equal on Hanzi/pinyin/level, 10 pinyin differences, 3 level differences. All 5000 remain unverified.
- Of the 157 unmatched: 145 have no same-Hanzi canonical entry, 10 share Hanzi and normalized pinyin under a different legacy key, and 2 share Hanzi but differ in pinyin.
- This is test-project-only. The separate Supabase project afsbtyelgwwrhxaexqna was inactive and not queried; no Production claims are made.
- No Supabase writes, schema changes, status promotions, PR #19/#20 edits, or Production deployments. PR #21 remains unchanged and open.
- Report commit: 9fee6e59a8a0e37a422e3187de0cfbe75e69edd0.

### Crosswalk terminology clarification
- In the 2026-12-03 crosswalk, the pinyin normalization removes tone marks and punctuation. The 10 unmatched same-Hanzi rows therefore share a tone-stripped base pinyin, not necessarily the same tone or pronunciation. The report wording was clarified; this is not a verified identity match.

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

### Vercel Preview validation
- Deployment: https://hanzi-path-dhb5e80qf-hanzi-path.vercel.app
- Stable branch alias: https://hanzi-path-git-quality-lesson-word-chunking-hanzi-path.vercel.app
- Inspector: https://vercel.com/hanzi-path/hanzi-path/DarAhRpzuAGwgMj2fVFkPPA1ekgA
- Deployment ID: `dpl_DarAhRpzuAGwgMj2fVFkPPA1ekgA`; state READY; target preview; branch and commit match PR head.
- Build logs: Vite transformed 1,636 modules; completed in 3.00 seconds; deployment completed.
- Non-blocking bundle warning: `dist/assets/index-BzA7p4xS.js` is 746.31 kB minified (234.22 kB gzip), above Vite's 500 kB advisory threshold. No evidence this warning was introduced by this small PR. Keep code-splitting investigation separate.
- Other non-blocking notices: npm `cache-dir` unknown environment config and esbuild install-script approval notice.
- Runtime-log query for the last 30 minutes returned no logs. A wider query failed due to Hobby plan retention. Absence of logs is not proof of no runtime errors.
- Automated web reader could not access the Preview URL. Deployment readiness and build output are verified, but a full interactive browser/UI smoke test (navigation, login, lesson interaction, responsive layout, and real Supabase catalog behavior) has NOT been completed and still requires human review.

## Immediate next action
1. Open the stable Preview alias in a browser and manually test HSK 2.0/3.0 lesson lists, especially pools around 26–31 words, lesson navigation, progress continuity, and mobile layout.
2. Confirm unverified catalog memberships do not appear in official lessons and authored curriculum lessons remain intact.
3. Review the 746.31 kB JS chunk warning separately; do not broaden PR #19 without approval.
4. Only after user review and explicit authorization may PR #19 be merged. Do not merge automatically or promote any deployment to Production.

## Context restoration and backup
- `HANZIPATH_CONTEXT.md` was absent from root on `main` and active PR branch at initial inspection (404).
- Restored on branch `docs/restore-hanzipath-context`; initial restoration commit: `7f6f32c50979af95658028f31e2cd2cf46e95915`.
- Review findings recorded in documentation commit: `a7f91a034a994763659c4fde3cc93f01eacefb82`.
- Pre-change backup reference: `backup/pre-context-sync-2026-12-02`.
- PR #19 code was not changed during this review. Documentation branch has not been merged into `main`.

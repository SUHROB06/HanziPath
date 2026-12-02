# HanziPath — Project Context

Last updated: 2026-12-02

## Repository
- GitHub: https://github.com/SUHROB06/HanziPath
- Default branch: `main`
- Default branch HEAD at context restoration: `0f26ff999ac8bc79c95e0a929a09b219435b63d6`
- Visibility: public
- Stack confirmed from repository and Vercel: React + TypeScript + Vite; Supabase integration; Vercel hosting.
- Production URL previously used by the project: https://hanzipath.vercel.app

## Product direction and non-negotiable constraints
HanziPath is a Chinese-learning platform supporting HSK 2.0 and HSK 3.0, with Russian, English, and Uzbek localization.

Preserve the existing product, design system, navigation, curriculum, and architecture. Do not redesign, replace frameworks, remove existing features, or make broad structural changes without explicit approval.

User operating rules:
1. Inspect the current repository state before changing files.
2. Work on a dedicated Git branch.
3. Create a backup reference before substantial changes.
4. Preserve all existing functionality.
5. Run TypeScript checks, tests, and production build; inspect GitHub Actions.
6. Use Vercel Preview for verification.
7. Never merge or publish to Production without separate explicit approval.
8. Update this context file after meaningful work.

## Current confirmed repository state (2026-12-02)
- The repository contains `.github/workflows/`, `src/`, `scripts/`, `supabase/`, SQL schema files, `package.json`, `tsconfig.json`, and `vite.config.ts`.
- GitHub Actions workflow files include:
  - `.github/workflows/quality-checks.yml`
  - `.github/workflows/build-vocabulary-data.yml`
- The latest main-branch commit observed during this review is `0f26ff999ac8bc79c95e0a929a09b219435b63d6` ("Keep guest learning progress separate from accounts").
- Immediately preceding main commit: `946b36eb930e83eb5ff3fe08ade4565127457ebf` ("Harden learning progress snapshot validation").
- Earlier recent work includes learning progress isolation/validation, HSK exam quality, profile and exam history, dictionary search, personal flashcards, and vocabulary data.

## Active unfinished work — PR #19
- PR: https://github.com/SUHROB06/HanziPath/pull/19
- Title: **Fix lesson vocabulary block sizing**
- State: OPEN, not merged; base `main`; head `quality/lesson-word-chunking`.
- Head commit at last verification: `02effb4fa4421d028d781ad88c326236643bfd24`.
- Files changed: `scripts/test-learning.mjs`, `src/App.tsx`, `src/data/lessonUnits.ts`.
- Scope:
  - Extract lesson word chunking into a testable helper.
  - Prefer 15–25 new words per lesson.
  - Keep a 26–30-word pool as one lesson rather than splitting into two underfilled lessons.
  - Preserve all words, order, and uniqueness; no block exceeds 30.
  - Exclude `membershipStatus === 'unverified'` from official course membership.
  - Keep curriculum templates, UI, routing, database, and Supabase unchanged.
- Boundary tests cover pool sizes 15, 25–31, 40, 50–51, 75–76, 100–101, and 250–251, plus empty and underfilled pools.

## PR #19 detailed review (2026-12-02)
### GitHub state
- PR remains OPEN and unmerged; mergeable=true; no requested reviewers.
- Six commits; three files changed; +60/-8.
- No submitted formal PR reviews and no inline review comments were present at review time.
- The only PR conversation comment was the Vercel bot Preview deployment notification.
- PR head SHA remains `02effb4fa4421d028d781ad88c326236643bfd24`; base SHA `0f26ff999ac8bc79c95e0a929a09b219435b63d6`.

### Code review observations
- `splitLessonWords` returns no chunks for an empty pool; preserves input order and item identity; uses balanced chunk sizes.
- Pools up to 30 words remain one lesson. For 31+ words, the algorithm uses `ceil(length / 25)` balanced chunks; tested boundary examples satisfy 15–25 words per chunk, with no chunk over 30.
- The helper does not mutate its input.
- `wordsForCourseLevel` excludes entries whose membership status is exactly `unverified`; generated HSK 2.0 and HSK 3.0 catalog records in `scripts/build-vocabulary-catalog.py` are tagged `source_verified`.
- `isCourseMembershipEligible(undefined)` deliberately returns true for legacy entries without a status field. This is a compatibility choice, not a strict allow-list. Revisit only if the product requirement changes to reject unknown/missing statuses.
- Authored lesson vocabulary is handled in a separate `authoredPool`; it is not governed by the catalog membership-status predicate. It currently originates from the existing authored curriculum dataset.
- No database migrations, Supabase writes, UI redesign, or architecture changes are included.

### GitHub Actions validation
- Run: https://github.com/SUHROB06/HanziPath/actions/runs/46846311227
- Workflow: **HanziPath quality checks**, run #113.
- Run status: completed; conclusion: SUCCESS.
- Job `verify`: SUCCESS.
- The workflow checked out the PR merge ref at merge commit `b4f34fc70ec94bdc622d6992ebe3d0b7c1659bd3` (PR head merged into the reviewed main base), not merely the head branch.
- `npm run test:learning`: passed; log reports learning logic, lesson-card uniqueness, HSK formats, listening bank, and dictionary tests passed. Dictionary audit: 11,147 rows, 11,105 unique entries, 42 duplicate rows collapsed; no missing hanzi, pinyin, Russian, English, or Uzbek values.
- `npm run build` runs `tsc -b && vite build`; completed successfully, so TypeScript project build and Vite production bundle both passed.
- Non-blocking warnings: Node.js 20 deprecation warning from GitHub Actions runner/action compatibility; `punycode` deprecation warning. No build/test failures observed.

### Vercel Preview validation
- Preview deployment: https://hanzi-path-dhb5e80qf-hanzi-path.vercel.app
- Stable branch alias: https://hanzi-path-git-quality-lesson-word-chunking-hanzi-path.vercel.app
- Inspector: https://vercel.com/hanzi-path/hanzi-path/DarAhRpzuAGwgMj2fVFkPPA1ekgA
- Deployment ID: `dpl_DarAhRpzuAGwgMj2fVFkPPA1ekgA`
- State: READY; target: preview; branch: `quality/lesson-word-chunking`; exact commit SHA matches PR head.
- Build logs confirm Vite transformed 1,636 modules and completed successfully in 3.00 seconds; deployment completed.
- Bundle warning: `dist/assets/index-BzA7p4xS.js` is 746.31 kB minified (234.22 kB gzip), above Vite's 500 kB advisory threshold. This is a non-blocking warning and not introduced by the small PR diff by any demonstrated evidence; do not broaden this PR to code-split or redesign without a separate task.
- Other non-blocking build notices: npm `cache-dir` unknown environment config and esbuild install-script approval notice.
- Runtime-log query returned no logs for the last 30 minutes. A previous wider query failed because Hobby plan retention did not allow that window. Absence of logs is not proof of absence of runtime errors.
- Automated page fetch through the available web reader could not access the Vercel Preview URL. Therefore deployment readiness and build output are verified, but a full interactive browser/UI smoke test (navigation, login, lesson interaction, responsive layout, and real Supabase-backed catalog behavior) has NOT been completed and still requires human visual/functional review.

## Immediate next action
1. Open the stable Preview alias in a browser and manually test both HSK 2.0 and HSK 3.0 lesson lists, especially pools around 26–31 words, lesson navigation, progress continuity, and mobile layout.
2. Confirm catalog entries with `unverified` membership do not appear in official lessons, while existing authored curriculum lessons remain intact.
3. Review the non-blocking 746.31 kB JS chunk warning separately; do not change it within PR #19 unless explicitly scoped.
4. Only after user review and explicit authorization may PR #19 be merged. Do not merge automatically or promote any deployment to Production.

## Context restoration note
At the start of this review, `HANZIPATH_CONTEXT.md` was not present at the repository root on `main` or on the active PR branch (GitHub returned 404). It has now been restored on dedicated branch `docs/restore-hanzipath-context`; initial restoration commit `7f6f32c50979af95658028f31e2cd2cf46e95915`, followed by context documentation update commit to be recorded after this review. A pre-change backup reference exists as branch `backup/pre-context-sync-2026-12-02`. PR #19 code was not changed during the review. The documentation branch has not been merged into `main`.

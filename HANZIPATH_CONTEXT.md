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

## Validation recorded for PR #19
- GitHub Actions run: https://github.com/SUHROB06/HanziPath/actions/runs/46846311227
- Workflow: **HanziPath quality checks**
- Head SHA: `02effb4fa4421d028d781ad88c326236643bfd24`
- Job `verify`: SUCCESS.
- Steps confirmed successful: dependency installation, learning/dictionary data tests, production bundle build.
- Vercel Preview deployment: https://hanzi-path-dhb5e80qf-hanzi-path.vercel.app
- Vercel deployment ID: `dpl_DarAhRpzuAGwgMj2fVFkPPA1ekgA`
- Deployment state: READY; branch `quality/lesson-word-chunking`; commit SHA matches PR head.
- GitHub commit status includes successful Vercel check.
- No Production deployment or merge was performed as part of this review.

## Immediate next action
PR #19 has passed the observed GitHub Actions checks and its matching Vercel Preview is READY. The remaining step for this task is human review of the Preview and PR diff, followed by explicit authorization before merging if merge would trigger Production deployment. Do not merge automatically.

## Context restoration note
At the start of this review, `HANZIPATH_CONTEXT.md` was not present at the repository root on `main` or on the active PR branch (GitHub returned 404). It has now been restored on dedicated branch `docs/restore-hanzipath-context` in commit `7f6f32c50979af95658028f31e2cd2cf46e95915`. A pre-change backup reference was created as branch `backup/pre-context-sync-2026-12-02`. The active PR #19 code was not changed by this context restoration. The documentation branch has not been merged into `main`.

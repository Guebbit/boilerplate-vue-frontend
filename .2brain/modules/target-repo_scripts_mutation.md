---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/mutation/
files: 10
updated: 2026-12-19T06:52:21.894835+00:00
---

# scripts/mutation/

## Purpose

This module runs mutation testing (Stryker) for the project and enforces a per-file quality bar on the results. Stryker's own thresholds are global, so a strong file can hide a weak one. The module therefore records each file's mutation score in a committed baseline and fails when a file drops. It also covers the ways Stryker is run: locally, on a branch diff, and as a sharded sweep on GitHub.

## Key parts

- **Ratchet** (`baseline.ts`, `check-baseline.ts`)
  - `baseline.ts` holds the logic. It fails when a file regresses, locks in improvements, and records new files explicitly, even at `0`. It never lowers a baseline on its own. That is a human decision made in a commit.
  - `check-baseline.ts` is the CLI. It reads the last Stryker JSON report and compares it to the baseline. It doesn't run Stryker, so CI can run and check in separate steps.
- **Scope** (`mutate-scope.ts`): derives the mutable file list from the `mutate` globs in `stryker.config.json`, so there is no hand-kept module list. It provides line counts for sizing shards and helpers that test whether a file, or a diff's changed files, are in scope.
- **Local and diff runs** (`run-tests.ts`, `run-diff.ts`, `pull-report.ts`)
  - `run-tests.ts` is the wrapper behind `npm run test:mutation`. It reads `.env`, clears leftover sandboxes, aborts an out-of-memory restart loop, and keeps the report whole after a partial run.
  - `run-diff.ts` mutates whole changed files for `npm run test:mutation:diff` and the `mutation-diff` PR job. It grades them in `--diff` mode and never records a baseline.
  - `pull-report.ts` backs `npm run test:mutation:pull`. It downloads the latest sweep report with the GitHub CLI and records the baseline from it, for you to review and commit.
- **GitHub sweep** (`ci/`)
  - `waves.ts` is the pure planner. It decides what each wave runs and turns timed-out shards into smaller pieces.
  - `slice-ignorer.ts` is a Stryker ignorer plugin that restricts a run to a line slice of one file. Nodes that cross a slice edge are tested by both neighbouring slices.
  - `merge.ts` folds shard reports into one HTML page, one JSON report and one run summary. It keeps one result per mutant and can overlay a partial run onto a whole report.
  - `cli.ts` is the CI-only entry point. Each workflow step calls one subcommand. It handles argument parsing, file I/O, git calls and output formatting, and leaves the logic to the pure modules.

## How it connects

The dependency graph links this module to the repository root and `scripts/`, which hold `stryker.config.json`, the npm scripts and `.env`. It also links to `scripts/audit/`. I haven't read the code that ties them together. The source documents only the root-level relationships: `mutate-scope.ts` reads the `mutate` globs from `stryker.config.json`, and the npm scripts `test:mutation`, `test:mutation:diff` and `test:mutation:pull` invoke these files. The graph also lists `src/infrastructure/utils/`, `src/modules/locales/`, `src/modules/observability/`, `src/ui/composables/` and `src/ui/organisms/`. These are most likely the application code that Stryker mutates, but the file descriptions don't say how this module relates to them.

## Where to start

- `baseline.ts`: the ratchet rules (fail on a drop, lock in gains, record new files) that every other script feeds into or grades against.
- `ci/waves.ts`: the sweep's sharding and retry strategy, if you are working on the GitHub runs. `ci/cli.ts` shows how the pieces are wired together.

## Connected modules
```mermaid
flowchart LR
    m_scripts_mutation["scripts/mutation/"]
    m_scripts["scripts/<br/>25 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_observability["src/modules/observability/<br/>36 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_mutation --- m_scripts
    m_scripts_mutation --- m_scripts_audit
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_modules_locales
    m_scripts_mutation --- m_src_modules_observability
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    style m_scripts_mutation stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_observability|src/modules/observability/]] · [[target-repo_src_ui_composables|src/ui/composables/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global only, so a strong file can hide a weak one in the pooled average. This module records each file's score in a committed baseline JSON file, then fails when a file drops, locks in improvements, and records new files explicitly (even at `0`). It never lowers a baseline on its own. Lowering one is a human decision made in a commit.
- `scripts/mutation/check-baseline.ts` — CLI entry point for the per-file mutation-score ratchet. It reads the Stryker JSON report from the last run, compares each file's score against the committed baseline file, and fails if any file regressed. It deliberately does not run Stryker itself, so the gate is cheap and a CI job can split the run and the check across steps.
- `scripts/mutation/ci/cli.ts` — The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Every step in the mutation workflows calls one subcommand. The logic lives in the pure modules beside it (`waves.ts`, `merge.ts`). This file only handles argument parsing, file I/O, git calls and output formatting. It is CI-only and is not used by `npm run test:mutation`.
- `scripts/mutation/ci/merge.ts` — Folds the Stryker reports from every shard of a GitHub mutation sweep into one report: one HTML page, one merged JSON report for the ratchet, and one run-page summary. It also overlays a local partial run onto a whole report, and trims the previous report down so a sweep can lay its shards over it.
- `scripts/mutation/ci/slice-ignorer.ts` — A Stryker ignorer plugin that narrows a mutation run to a line slice of one file. It lets the GitHub sweep split a file that is too slow for one 6-hour job across several jobs without losing or changing any mutant. Stryker's `--mutate file:10-50` only mutates nodes wholly inside the range, so a node that crosses a slice edge (a function body, a schema object) would be mutated by no slice. This plugin instead ignores every subtree that does not touch the slice. A node crossing an edge is tested by both neighbouring slices, and `merge.ts` keeps one result.
- `scripts/mutation/ci/waves.ts` — The pure planner for the GitHub mutation-testing sweep. It decides what each wave's matrix runs and what a failed shard becomes in the next wave. Per-line cost varies about 10× between files and nothing cheap predicts it, so the plan is allowed to be wrong. A shard that runs out of time comes back as smaller pieces. The file does no I/O. `cli.ts` does the reading and writing.
- `scripts/mutation/mutate-scope.ts` — Computes the Stryker mutation-testing scope by reading the `mutate` globs from `stryker.config.json`, instead of keeping a hand-copied module list that could drift. It lists every mutable `.ts` file, gives a line count used to size shards, and offers helpers to test whether a file, or a diff's changed files, fall inside that scope.
- `scripts/mutation/pull-report.ts` — CLI script behind `npm run test:mutation:pull`. It downloads the newest mutation-testing sweep's report from GitHub into the same place a local run writes it. It then records the mutation baseline from that report. The report is the single source and the baseline is derived from it, as in CI, so the two can't disagree. After it runs, you review the baseline diff and commit it. It needs the GitHub CLI, logged in with `gh auth login`.
- `scripts/mutation/run-diff.ts` — Runs mutation testing (Stryker) scoped to the files a branch changed, backing `npm run test:mutation:diff` and the `mutation-diff` pull-request job. It mutates whole changed files, then grades the result with the per-file baseline ratchet in `--diff` mode. It never records a baseline, so a partial report can't erase it. It is a port of the backend's equivalent script and doesn't need that script's `stryker-run`, `git-base` or `modules-on-disk` helpers.
- `scripts/mutation/run-tests.ts` — Executable wrapper (`tsx`) behind `npm run test:mutation` that launches Stryker instead of calling `stryker run` directly. It does four things a JSON config can't: reads machine-specific settings from `.env`, clears leftover sandboxes, aborts a run stuck in an out-of-memory restart loop, and keeps the mutation report whole after a partial (`--mutate`) run. A backend repo has a similar wrapper with a different scratch root and OOM hint.

---
[[target-repo_INDEX|← target-repo index]]

---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/mutation/
files: 10
updated: 2026-12-29T06:22:22.483248+00:00
---

# scripts/mutation/

## Purpose

`scripts/mutation/` is the tooling around Stryker mutation testing. It decides which files are in scope, launches local and GitHub runs, and grades the results with a per-file score ratchet. Stryker's own thresholds are global only, so a strong file can hide a weak one in the pooled average. A committed baseline JSON records each file's score, and a file that drops below its baseline fails.

## Key parts

- **Ratchet** (`baseline.ts`, `check-baseline.ts`)
  - `baseline.ts` holds the logic. It fails files that drop, locks in improvements, and records new files explicitly, including at `0`. It never lowers a baseline automatically.
  - `check-baseline.ts` is the CLI. It reads the Stryker JSON report from the last run and compares it to the baseline. It does not run Stryker, so CI can run Stryker and the check as separate steps.
- **Scope** (`mutate-scope.ts`): reads the `mutate` globs from `stryker.config.json` instead of keeping a copied module list. It lists mutable `.ts` files, gives line counts used to size shards, and has helpers to test whether a file or a diff falls inside the scope.
- **Local runs** (`run-tests.ts`, `run-diff.ts`, `pull-report.ts`)
  - `run-tests.ts` is the wrapper behind `npm run test:mutation`. It reads machine-specific settings from `.env`, clears leftover sandboxes, aborts a run stuck in an out-of-memory restart loop, and keeps the report whole after a partial `--mutate` run.
  - `run-diff.ts` backs `npm run test:mutation:diff` and the `mutation-diff` PR job. It mutates the whole of each changed file and grades the result in the ratchet's `--diff` mode. It never records a baseline.
  - `pull-report.ts` backs `npm run test:mutation:pull`. It downloads the newest sweep's report from GitHub with `gh` and records a fresh baseline from it.
- **GitHub sweep** (`ci/`), used only by CI
  - `cli.ts` is the entry point. Each workflow step calls one subcommand. It handles arguments, file I/O, git calls and output formatting.
  - `waves.ts` is the pure planner. It decides what each wave's matrix runs and turns a shard that ran out of time into smaller pieces for the next wave.
  - `merge.ts` folds all shard reports into one HTML page, one `mutation.json` and one summary. It can also overlay a local partial run onto a whole report, and trim the previous report down to the files a sweep won't replace.
  - `slice-ignorer.ts` is a Stryker ignorer plugin that restricts a run to a line slice of one file. It ignores every subtree that doesn't touch the slice. A node crossing a slice edge is therefore tested by both neighbouring slices, and `merge.ts` keeps one result.

## How it connects

- Scripts here run from the repository root. They are wired to `npm run test:mutation*` scripts and read `stryker.config.json` and the committed baseline file.
- It sits inside `scripts/`. `scripts/audit/` is a neighbouring tooling directory in the dependency graph. The evidence here doesn't describe what they share.
- The mutated code is the application source, which the dependency graph links to `src/infrastructure/utils/`, `src/ui/composables/` and `src/ui/organisms/`. `mutate-scope.ts` finds the files through the `mutate` globs, and the ratchet scores them file by file.
- `run-tests.ts` is a port of a similar backend wrapper. `run-diff.ts` is also a port of a backend script, but doesn't need that script's helpers.

## Where to start

- `baseline.ts`: it defines the ratchet rules that everything else feeds into or enforces.
- `ci/cli.ts`: it shows how the GitHub sweep is assembled from the pure `waves.ts` and `merge.ts` modules.

## Connected modules
```mermaid
flowchart LR
    m_scripts_mutation["scripts/mutation/"]
    m_scripts["scripts/<br/>26 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_mutation --- m_scripts
    m_scripts_mutation --- m_scripts_audit
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    style m_scripts_mutation stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]] · [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score ratchet on top of Stryker's JSON report. Stryker's thresholds are global only (`high`/`low`/`break`), so a strong file can hide a weak one in the pooled average. This file records each file's score in a committed baseline JSON file, then fails files that drop, locks in improvements, and records new files explicitly (including at `0`). Nothing here lowers a baseline automatically. Lowering one is a human decision made in a commit.
- `scripts/mutation/check-baseline.ts` — CLI entry point for the per-file mutation-score ratchet. It reads the Stryker JSON report from the last run, compares each file's score against the committed baseline file, and fails if any file regressed. It deliberately does not run Stryker itself, so the gate is cheap and a CI job can split the run and the check across steps.
- `scripts/mutation/ci/cli.ts` — The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Every step in the mutation workflows calls one subcommand. The logic lives in the pure modules beside it (`waves.ts`, `merge.ts`). This file only handles argument parsing, file I/O, git calls and output formatting. It is CI-only and is not used by `npm run test:mutation`.
- `scripts/mutation/ci/merge.ts` — Folds the Stryker reports from every shard of a GitHub mutation sweep into one report: one HTML page, one `mutation.json` for the ratchet, and one run summary. It also overlays a local partial run onto a whole report, and trims the previous report down to the files a sweep will not replace.
- `scripts/mutation/ci/slice-ignorer.ts` — A Stryker ignorer plugin that narrows a mutation run to a line slice of one file. It lets the GitHub sweep split a file that is too slow for one 6-hour job across several jobs without losing or changing any mutant. Stryker's `--mutate file:10-50` only mutates nodes wholly inside the range, so a node that crosses a slice edge (a function body, a schema object) would be mutated by no slice. This plugin instead ignores every subtree that does not touch the slice. A node crossing an edge is tested by both neighbouring slices, and `merge.ts` keeps one result.
- `scripts/mutation/ci/waves.ts` — The pure planner for the GitHub mutation-testing sweep. It decides what each wave's matrix runs and what a failed shard becomes in the next wave. Per-line cost varies about 10× between files and nothing cheap predicts it, so the plan is allowed to be wrong. A shard that runs out of time comes back as smaller pieces. The file does no I/O. `cli.ts` does the reading and writing.
- `scripts/mutation/mutate-scope.ts` — Computes the Stryker mutation-testing scope by reading the `mutate` globs from `stryker.config.json`, instead of keeping a hand-copied module list that could drift. It lists every mutable `.ts` file, gives a line count used to size shards, and offers helpers to test whether a file, or a diff's changed files, fall inside that scope.
- `scripts/mutation/pull-report.ts` — CLI script (`npm run test:mutation:pull`) that downloads the newest mutation-testing sweep's report from GitHub and records a fresh baseline from it. The report is the single source, and the baseline is derived from it the same way CI does it, so the two cannot disagree. It requires the GitHub CLI to be logged in (`gh auth login`).
- `scripts/mutation/run-diff.ts` — Runs mutation testing (Stryker) scoped to the files a branch changed, backing `npm run test:mutation:diff` and the `mutation-diff` pull-request job. It mutates whole changed files, then grades the result with the per-file baseline ratchet in `--diff` mode. It never records a baseline, so a partial report can't erase it. It is a port of the backend's equivalent script and doesn't need that script's `stryker-run`, `git-base` or `modules-on-disk` helpers.
- `scripts/mutation/run-tests.ts` — Executable wrapper (`tsx`) behind `npm run test:mutation` that launches Stryker instead of calling `stryker run` directly. It does four things a JSON config can't: reads machine-specific settings from `.env`, clears leftover sandboxes, aborts a run stuck in an out-of-memory restart loop, and keeps the mutation report whole after a partial (`--mutate`) run. A backend repo has a similar wrapper with a different scratch root and OOM hint.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

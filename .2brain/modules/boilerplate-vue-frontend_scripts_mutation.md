---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: scripts/mutation/
files: 10
updated: 2026-12-29T05:17:41.932269+00:00
---

# scripts/mutation/

## Purpose

`scripts/mutation/` is the tooling around Stryker mutation testing. Stryker's built-in thresholds are global only, so this module adds a per-file score ratchet. It reads Stryker's JSON report, compares each file's score with a committed baseline, and fails if a file's score drops. The module also runs Stryker locally, scopes it to changed files, and splits and merges the large GitHub CI sweep.

## Key parts

- **Ratchet** (`baseline.ts`, `check-baseline.ts`): `baseline.ts` computes per-file scores and compares them with the baseline JSON. A drop fails, an improvement can be locked in, and a new file needs an explicit entry, including `0`. `check-baseline.ts` is the CLI behind `test:mutation:check` and `test:mutation:baseline`. It only reads the last report and never runs Stryker, so CI can run the gate as its own step.
- **Local runs** (`run-tests.ts`, `run-diff.ts`, `pull-report.ts`):
  - `run-tests.ts` wraps `npx stryker run` (`npm run test:mutation`). It reads `.env` settings, clears leftover sandboxes, aborts on an out-of-memory restart loop, and keeps the report whole after partial `--mutate` runs.
  - `run-diff.ts` mutates only the whole files a branch changed, then grades them with the ratchet in `--diff` mode. It never records a baseline.
  - `pull-report.ts` downloads the newest sweep report from GitHub with `gh` and derives the baseline from it.
- **Scope** (`mutate-scope.ts`): reads the `mutate` globs from `stryker.config.json` instead of keeping a copied module list. It lists mutable `.ts` files, gives line counts for sizing shards, and checks whether files or diffs fall inside the scope.
- **CI sweep** (`ci/`):
  - `cli.ts` is the entry point. Each step in `mutation.yml` and `mutation-wave.yml` calls one subcommand, and it handles I/O, git and arguments.
  - `waves.ts` is the pure planner. It decides what each wave runs, and a shard that times out comes back as smaller pieces.
  - `slice-ignorer.ts` is a Stryker ignorer plugin that limits a run to a line slice of one file. A node crossing a slice edge is tested by both neighbouring slices.
  - `merge.ts` folds the shard reports into one HTML page, one `mutation.json` and one summary. It keeps one result for mutants tested twice, overlays local partial runs, and trims the previous report for the next sweep.

## How it connects

- `stryker.config.json` at the repository root is the source of truth for the mutation scope. `mutate-scope.ts` reads it, and the `npm run test:mutation*` scripts and GitHub workflows call into this module.
- `run-diff.ts` is a port of the backend's equivalent script. It reimplements that script's `stryker-run`, `git-base` and `modules-on-disk` helpers' behavior without using them.
- The listed neighbours (`scripts/`, `scripts/audit/`, `scripts/testing/`, `src/infrastructure/utils/`, `src/ui/composables/`, `src/ui/organisms/`) are dependency-graph links. The files here don't document a specific relationship with them, so this page doesn't describe one.

## Where to start

- `baseline.ts`: the per-file ratchet is the core idea, and the other scripts feed it or enforce it.
- `ci/cli.ts`: it shows how the CI steps use `waves.ts`, `merge.ts` and `slice-ignorer.ts`.

## Connected modules
```mermaid
flowchart LR
    m_scripts_mutation["scripts/mutation/"]
    m_scripts["scripts/<br/>9 files"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_testing["scripts/testing/<br/>3 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_ui_composables["src/ui/composables/<br/>17 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_mutation --- m_scripts
    m_scripts_mutation --- m_scripts_audit
    m_scripts_mutation --- m_scripts_testing
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    style m_scripts_mutation stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_scripts|scripts/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_testing|scripts/testing/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_ui_composables|src/ui/composables/]] · [[boilerplate-vue-frontend_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global only, so one `break` value lets strong files hide weak ones. This module reads Stryker's JSON report, computes a score per file, and compares each score with the committed baseline JSON file. A drop fails the check, an improvement can be locked in, and a new file gets an explicit entry, including `0`.
- `scripts/mutation/check-baseline.ts` — CLI for the per-file mutation-testing ratchet. It reads the last Stryker JSON report, compares each file's score to the committed baseline file, and fails if any file regressed. It does not run Stryker itself, so the check is cheap and a CI job can split the run and the gate into separate steps. It is run via `npm run test:mutation:check` and `npm run test:mutation:baseline`.
- `scripts/mutation/ci/cli.ts` — The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Each step in `mutation.yml` and `mutation-wave.yml` calls one subcommand. The logic lives in the pure modules beside it, and this file handles file I/O, git, argument parsing and output. It is CI-only and is not used by `npm run test:mutation`.
- `scripts/mutation/ci/merge.ts` — Folds the Stryker reports from every shard of a GitHub mutation-testing sweep into one report: one HTML page, one `mutation.json` for the ratchet, and one run-page summary. It also overlays a local partial run onto a whole report, and trims the previous report down so a sweep can lay its shards over it.
- `scripts/mutation/ci/slice-ignorer.ts` — A Stryker ignorer plugin that narrows a mutation run to a line slice of one file. It lets the GitHub sweep split a file that is too slow for one 6-hour job across several jobs without losing or changing any mutant. Stryker's `--mutate file:10-50` only mutates nodes wholly inside the range, so a node that crosses a slice edge (a function body, a schema object) would be mutated by no slice. This plugin instead ignores every subtree that does not touch the slice. A node crossing an edge is tested by both neighbouring slices, and `merge.ts` keeps one result.
- `scripts/mutation/ci/waves.ts` — The pure planner for the GitHub mutation-testing sweep. It decides what each wave's matrix runs and what a failed shard becomes in the next wave. Per-line cost varies about 10× between files and nothing cheap predicts it, so the plan is allowed to be wrong. A shard that runs out of time comes back as smaller pieces. The file does no I/O. `cli.ts` does the reading and writing.
- `scripts/mutation/mutate-scope.ts` — Computes the Stryker mutation-testing scope by reading the `mutate` globs from `stryker.config.json`, instead of keeping a hand-copied module list that could drift. It lists every mutable `.ts` file, gives a line count used to size shards, and offers helpers to test whether a file, or a diff's changed files, fall inside that scope.
- `scripts/mutation/pull-report.ts` — CLI script (`npm run test:mutation:pull`) that downloads the newest mutation-testing sweep's report from GitHub and then records the mutation baseline from it. The report is the single source, and the baseline is derived from it exactly as the sweep does in CI, so the two can't disagree. It requires the GitHub CLI to be logged in (`gh auth login`).
- `scripts/mutation/run-diff.ts` — Runs mutation testing (Stryker) scoped to the files a branch changed, backing `npm run test:mutation:diff` and the `mutation-diff` pull-request job. It mutates whole changed files, then grades the result with the per-file baseline ratchet in `--diff` mode. It never records a baseline, so a partial report can't erase it. It is a port of the backend's equivalent script and doesn't need that script's `stryker-run`, `git-base` or `modules-on-disk` helpers.
- `scripts/mutation/run-tests.ts` — Wrapper script behind `npm run test:mutation` that runs Stryker (`npx stryker run`) instead of calling it bare. It does four things a JSON config can't: reads machine-specific settings from `.env`, clears leftover sandboxes, aborts on an out-of-memory restart loop, and keeps the mutation report whole after partial (`--mutate`) runs.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

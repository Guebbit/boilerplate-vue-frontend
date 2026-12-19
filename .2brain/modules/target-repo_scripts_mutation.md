---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/mutation/
files: 10
updated: 2026-12-19T04:53:07.713323+00:00
---

# scripts/mutation/

## Purpose

`scripts/mutation/` is the tooling around Stryker mutation testing. Stryker's thresholds are global only, so this module adds a per-file score ratchet. Each file's score is recorded in a committed baseline JSON file. A drop below the recorded score fails the check, and improvements are locked in. The module also wraps local Stryker runs, scopes runs to a branch's changed files, and plans and merges the sharded sweeps that run in GitHub CI.

## Key parts

- **Ratchet core**
  - `baseline.ts` holds the pure ratchet logic and the I/O helpers the other scripts share.
  - `check-baseline.ts` reads the last Stryker JSON report, compares each file to the baseline, and fails on any regression. It never runs Stryker, so CI can run the sweep and the gate as separate steps. It backs `npm run test:mutation:check` and `test:mutation:baseline`.
- **Scope**
  - `mutate-scope.ts` reads the `mutate` globs from `stryker.config.json` instead of keeping a hand-copied module list. It lists mutable `.ts` files, gives line counts used to size shards, and tests whether a file or a diff falls in scope.
- **Local runners**
  - `run-tests.ts` is the wrapper behind `npm run test:mutation`. It runs `npx stryker run` and adds four things on top:
    - reading machine-specific settings from `.env`
    - clearing leftover sandboxes
    - aborting on an out-of-memory restart loop
    - keeping the report whole after partial `--mutate` runs
  - `run-diff.ts` mutates whole changed files and grades them with the ratchet in `--diff` mode. It backs `npm run test:mutation:diff` and the `mutation-diff` PR job. It never records a baseline.
  - `pull-report.ts` downloads the newest sweep report from GitHub with `gh` and records the baseline from it. It backs `npm run test:mutation:pull`.
- **CI sweep (`ci/`)**
  - `cli.ts` is the `tsx` entry point that every mutation workflow step calls as a subcommand. It does the I/O. It prints `key=value` lines to stdout for `$GITHUB_OUTPUT` and logs to stderr.
  - `waves.ts` is the pure planner. It decides what each wave's matrix runs, and a shard that runs out of time comes back as smaller pieces in the next wave.
  - `merge.ts` folds the shard reports into one report. It also overlays a partial local run onto a whole report and trims the previous report so a sweep can lay its shards over it.
  - `slice-ignorer.ts` is a Stryker ignorer plugin that limits a run to a line slice of one file. It ignores every subtree that doesn't touch the slice, so a node that crosses a slice edge is tested by both neighbouring slices, and `merge.ts` keeps one result.

## How it connects

The module's dependency graph links it to the repository root, `scripts/`, `scripts/audit/`, `src/infrastructure/utils/`, `src/ui/composables/` and `src/ui/organisms/`. The evidence available for this page doesn't say which imports or calls produce those links.

- **Repository root:** the module reads `stryker.config.json` (through `mutate-scope.ts`) and `.env` (through `run-tests.ts`). The `npm run test:mutation*` scripts invoke these files.
- **`src/` modules:** the files mutated by Stryker are `.ts` sources selected by the config's `mutate` globs. The `src/infrastructure/utils/`, `src/ui/composables/` and `src/ui/organisms/` links are probably those targets, but this isn't confirmed.
- **`scripts/` and `scripts/audit/`:** these are sibling script areas. I can't confirm what is shared with them.
- `run-diff.ts` is a port of the backend's equivalent script. It doesn't need that script's `stryker-run`, `git-base` or `modules-on-disk` helpers.

## Where to start

- `baseline.ts`: the ratchet idea and the shared helpers that the other scripts build on.
- `check-baseline.ts`: the shortest route from a Stryker report to a pass or fail. For the CI side, read `ci/cli.ts` next to see how `waves.ts` and `merge.ts` are used.

## Connected modules
```mermaid
flowchart LR
    m_scripts_mutation["scripts/mutation/"]
    m_scripts["scripts/<br/>17 files"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_ui_composables["src/ui/composables/<br/>16 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_mutation --- m_scripts
    m_scripts_mutation --- m_scripts_audit
    m_scripts_mutation --- m_src_infrastructure_utils
    m_scripts_mutation --- m_src_ui_composables
    m_scripts_mutation --- m_src_ui_organisms
    style m_scripts_mutation stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_ui_composables|src/ui/composables/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score ratchet on top of Stryker. Stryker's thresholds are global only, so one pooled number lets strong files hide weak ones. This module records each file's score in a committed baseline JSON file. A drop below the recorded score fails the check, and improvements are locked in. It also holds the pure logic and I/O helpers that the mutation scripts share.
- `scripts/mutation/check-baseline.ts` — CLI for the per-file mutation-testing ratchet. It reads the last Stryker JSON report, compares each file's score to the committed baseline file, and fails if any file regressed. It does not run Stryker itself, so the check is cheap and a CI job can split the run and the gate into separate steps. It is run via `npm run test:mutation:check` and `npm run test:mutation:baseline`.
- `scripts/mutation/ci/cli.ts` — The command-line entry point (`#!/usr/bin/env tsx`) for the GitHub mutation-testing runs. Every step in the mutation workflows calls one subcommand. The logic lives in the pure modules beside this file (`waves.ts`, `merge.ts`), and this file handles the I/O between them. It is CI only: `npm run test:mutation` does not use it. `key=value` lines on stdout are meant for `>> "$GITHUB_OUTPUT"`, and human-readable logs go to stderr.
- `scripts/mutation/ci/merge.ts` — Folds the Stryker reports from every shard of a GitHub mutation-testing sweep into one report. That one report feeds the HTML page, the ratchet's mutation report JSON and the run summary. It also overlays a local partial run onto a whole report, and trims the previous report down so a sweep can lay its shards over it.
- `scripts/mutation/ci/slice-ignorer.ts` — A Stryker ignorer plugin that narrows a mutation run to a line slice of one file. It lets the GitHub sweep split a file that is too slow for one 6-hour job across several jobs without losing or changing any mutant. Stryker's `--mutate file:10-50` only mutates nodes wholly inside the range, so a node that crosses a slice edge (a function body, a schema object) would be mutated by no slice. This plugin instead ignores every subtree that does not touch the slice. A node crossing an edge is tested by both neighbouring slices, and `merge.ts` keeps one result.
- `scripts/mutation/ci/waves.ts` — The pure planner for the GitHub mutation-testing sweep. It decides what each wave's matrix runs and what a failed shard becomes in the next wave. Per-line cost varies about 10× between files and nothing cheap predicts it, so the plan is allowed to be wrong. A shard that runs out of time comes back as smaller pieces. The file does no I/O. `cli.ts` does the reading and writing.
- `scripts/mutation/mutate-scope.ts` — Computes the Stryker mutation-testing scope by reading the `mutate` globs from `stryker.config.json`, instead of keeping a hand-copied module list that could drift. It lists every mutable `.ts` file, gives a line count used to size shards, and offers helpers to test whether a file, or a diff's changed files, fall inside that scope.
- `scripts/mutation/pull-report.ts` — CLI script (`npm run test:mutation:pull`) that downloads the newest mutation-testing sweep's report from GitHub and then records the mutation baseline from it. The report is the single source, and the baseline is derived from it exactly as the sweep does in CI, so the two can't disagree. It requires the GitHub CLI to be logged in (`gh auth login`).
- `scripts/mutation/run-diff.ts` — Runs mutation testing (Stryker) scoped to the files a branch changed, backing `npm run test:mutation:diff` and the `mutation-diff` pull-request job. It mutates whole changed files, then grades the result with the per-file baseline ratchet in `--diff` mode. It never records a baseline, so a partial report can't erase it. It is a port of the backend's equivalent script and doesn't need that script's `stryker-run`, `git-base` or `modules-on-disk` helpers.
- `scripts/mutation/run-tests.ts` — Wrapper script behind `npm run test:mutation` that runs Stryker (`npx stryker run`) instead of calling it bare. It does four things a JSON config can't: reads machine-specific settings from `.env`, clears leftover sandboxes, aborts on an out-of-memory restart loop, and keeps the mutation report whole after partial (`--mutate`) runs.

---
[[target-repo_INDEX|← target-repo index]]

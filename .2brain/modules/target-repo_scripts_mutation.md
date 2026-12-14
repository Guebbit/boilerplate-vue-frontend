---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/mutation/
files: 5
updated: 2026-12-14T09:36:04.592779+00:00
---

# scripts/mutation/

## Purpose

This module adds tooling around Stryker mutation testing for the frontend. It enforces a per-file mutation-score ratchet, since Stryker's own `thresholds` are global only and a strong file can hide a weak one in the pooled average. It also wraps the Stryker run itself, keeps one whole report on disk after partial runs, and pulls the nightly report from GitHub for local use.

## Key parts

- **Baseline ratchet** (`baseline.ts`, `check-baseline.ts`)
  - `baseline.ts` records each file's score in a committed baseline JSON file (path in `MUTATION_BASELINE_PATH`) and compares later runs against it. Drops fail, improvements are locked in, and new files need an explicit entry (even `0`).
  - `check-baseline.ts` is the CLI. It reads the last Stryker JSON report and checks it against the baseline, or with `--update` records improvements and new files. It does not run Stryker, so CI can run the tests and the gate in separate steps.
- **Running Stryker** (`run-tests.ts`)
  - The wrapper behind `npm run test:mutation`, which launches `npx stryker run`.
  - It adds what a JSON config can't: machine-specific settings from `.env`, clearing leftover sandboxes, aborting an out-of-memory restart loop, and keeping the report whole after a partial (`--mutate`) run.
- **Report merging** (`overlay.ts`)
  - Lays a partial run over the full report already in `reports/mutation/`, so one report always covers every file.
  - It renumbers test and mutant ids, because Stryker numbers them per report and two reports would collide.
  - The backend has an equivalent overlay in `<paired-backend>/scripts/mutation/ci/merge.ts`.
- **Pulling the nightly report** (`pull-report.ts`)
  - The script behind `npm run test:mutation:pull`. It downloads the latest nightly report from GitHub and places it where a local run would write it.
  - It then regenerates the baseline from that report, as the nightly does. You review the baseline diff and commit it.
  - Requires the GitHub CLI, logged in via `gh auth login`.

## How it connects

- These are scripts invoked through `npm run` entries in the repository root (`test:mutation`, `test:mutation:pull`). They run `npx stryker run` and write to `reports/mutation/`. The committed baseline file is located through `MUTATION_BASELINE_PATH`.
- It sits under `scripts/` alongside the other repository tooling.
- The dependency graph links it to `src/ui/organisms/`. The documented purposes don't say how, so check the source for that link.
- It is paired with the backend's mutation tooling, mirroring its overlay logic.

## Where to start

- `run-tests.ts`: the entry point behind `npm run test:mutation`. It shows how a run is launched and how the report is kept whole.
- `baseline.ts`: the core of the ratchet. It explains why per-file scores are tracked and how comparison and updates work. `check-baseline.ts` is the thin CLI over it.

## Connected modules
```mermaid
flowchart LR
    m_scripts_mutation["scripts/mutation/"]
    m_scripts["scripts/<br/>14 files"]
    m_src_ui_organisms["src/ui/organisms/<br/>14 files"]
    m_scripts_mutation --- m_scripts
    m_scripts_mutation --- m_src_ui_organisms
    style m_scripts_mutation stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_src_ui_organisms|src/ui/organisms/]]

## Files
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global only, so a strong file can hide a weak one in the pooled average. This module records each file's score in a committed baseline JSON file (path in `MUTATION_BASELINE_PATH`) and compares later runs against it. Scores that drop fail the check, scores that improve are locked in, and new files get an explicit entry (even `0`).
- `scripts/mutation/check-baseline.ts` — CLI for the per-file mutation-score ratchet. It reads the last Stryker run's JSON report and either checks it against the committed baseline file or, with `--update`, records improvements and new files. It does not run Stryker itself, so the check is cheap and a CI job can split the run and the gate across steps.
- `scripts/mutation/overlay.ts` — Lays a partial Stryker mutation run (`npm run test:mutation -- --mutate <file>`) over the whole report already on disk, so `reports/mutation/` keeps one report covering every file. Because Stryker numbers test and mutant ids per report (so two reports collide), the overlay renumbers them. The module doc notes that the backend has an equivalent overlay in `<paired-backend>/scripts/mutation/ci/merge.ts`.
- `scripts/mutation/pull-report.ts` — CLI script (`npm run test:mutation:pull`) that downloads the latest nightly mutation-testing report from GitHub and places it where a local run would write it. It then regenerates the mutation baseline from that report, the same way the nightly does, so the report and baseline can't disagree. The user reviews the baseline diff and commits it. Requires the GitHub CLI, logged in via `gh auth login`.
- `scripts/mutation/run-tests.ts` — Wrapper behind `npm run test:mutation` that launches Stryker (`npx stryker run`) instead of calling it bare. It adds four things a JSON config can't do: machine-specific settings from `.env`, clearing leftover sandboxes, aborting an out-of-memory restart loop, and keeping the mutation report whole after a partial (`--mutate`) run.

---
[[target-repo_INDEX|← target-repo index]]

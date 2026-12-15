---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: scripts/mutation/
files: 5
updated: 2026-12-15T05:45:33.098848+00:00
---

# scripts/mutation/

## Purpose

This module adds a per-file mutation-score ratchet on top of Stryker and keeps the mutation report usable. Stryker's `thresholds` are global, so a strong file can hide a weak one in the average. Here each file's score is recorded in a committed baseline JSON file, and later runs are compared against it. The module also launches Stryker through a wrapper, merges partial runs into the full report, and pulls the nightly report for local use.

## Key parts

- **Ratchet logic**
  - `baseline.ts` holds the core logic. A score drop fails the check. An improvement can be locked in. A new file needs an explicit entry, even if that entry is `0`.
  - Nothing here lowers a baseline automatically. Lowering one is a human decision made in a commit.
  - `check-baseline.ts` is the CLI for the ratchet. It reads the last Stryker JSON report and checks it against the baseline. With `--update` it records improvements and new files. It doesn't run Stryker, so a CI job can split the run and the gate into separate steps.
- **Running Stryker**
  - `run-tests.ts` is the wrapper behind `npm run test:mutation`. It runs `npx stryker run` and adds four things a JSON config can't do:
    - machine-specific settings from `.env`;
    - clearing leftover sandboxes;
    - aborting an out-of-memory restart loop;
    - keeping the report whole after a partial `--mutate` run.
- **Report handling**
  - `overlay.ts` lays a partial run over the whole report on disk, so `reports/mutation/` keeps one report covering every file. Stryker numbers test and mutant ids per report, so the overlay renumbers them to avoid collisions. Its module doc says the backend has an equivalent overlay in `<paired-backend>/scripts/mutation/ci/merge.ts`.
  - `pull-report.ts` (`npm run test:mutation:pull`) downloads the latest nightly report from GitHub and places it where a local run would write it. It then regenerates the baseline from that report, the same way the nightly does, so the two can't disagree. You review the baseline diff and commit it. It needs the GitHub CLI, logged in with `gh auth login`.

## How it connects

- It sits under `scripts/`, alongside the repository's other tooling scripts. It is invoked through `npm run` scripts (`test:mutation`, `test:mutation:pull`) defined at the repository root.
- The root also holds the Stryker configuration and the `reports/mutation/` output that these scripts read and write.
- The dependency graph links it to `src/ui/organisms/`. The evidence here doesn't say how, so treat that link as the mutation-tested UI code and check the imports before relying on it.
- The overlay logic is mirrored by a counterpart in the paired backend's `scripts/mutation/ci/merge.ts`.

## Where to start

- `baseline.ts`: it explains why the ratchet exists and what rules it enforces (fail on drop, explicit entry for new files, no automatic lowering).
- `run-tests.ts`: it is the everyday entry point (`npm run test:mutation`), and it shows how the other pieces fit around a Stryker run.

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
- `scripts/mutation/baseline.ts` — Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global, so a strong file can hide a weak one in the average. This module records each file's score in a committed baseline JSON file and compares later runs against it. A drop fails the check, an improvement can be locked in, and a new file gets an explicit entry, even if that entry is `0`. Nothing here lowers a baseline automatically. Lowering one is a human decision made in a commit.
- `scripts/mutation/check-baseline.ts` — CLI for the per-file mutation-score ratchet. It reads the last Stryker run's JSON report and either checks it against the committed baseline file or, with `--update`, records improvements and new files. It does not run Stryker itself, so the check is cheap and a CI job can split the run and the gate across steps.
- `scripts/mutation/overlay.ts` — Lays a partial Stryker mutation run (`npm run test:mutation -- --mutate <file>`) over the whole report already on disk, so `reports/mutation/` keeps one report covering every file. Because Stryker numbers test and mutant ids per report (so two reports collide), the overlay renumbers them. The module doc notes that the backend has an equivalent overlay in `<paired-backend>/scripts/mutation/ci/merge.ts`.
- `scripts/mutation/pull-report.ts` — CLI script (`npm run test:mutation:pull`) that downloads the latest nightly mutation-testing report from GitHub and places it where a local run would write it. It then regenerates the mutation baseline from that report, the same way the nightly does, so the report and baseline can't disagree. The user reviews the baseline diff and commits it. Requires the GitHub CLI, logged in via `gh auth login`.
- `scripts/mutation/run-tests.ts` — Wrapper behind `npm run test:mutation` that launches Stryker (`npx stryker run`) instead of calling it bare. It adds four things a JSON config can't do: machine-specific settings from `.env`, clearing leftover sandboxes, aborting an out-of-memory restart loop, and keeping the mutation report whole after a partial (`--mutate`) run.

---
[[target-repo_INDEX|← target-repo index]]

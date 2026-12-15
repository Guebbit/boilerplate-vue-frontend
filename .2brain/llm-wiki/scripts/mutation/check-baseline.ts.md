---
source: scripts/mutation/check-baseline.ts
source_sha256: 35225ff3bc7ceaf643c63a26956a440b265d3a9a667cf70d3490ff096802e4cc
context_sha256: 04bc6b0817d9512788363332c31c549ec9a2c3c148c4d5815ac9445ef18302d5
generated_at: 2026-12-14T09:45:21.697872+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/check-baseline.ts

## Purpose
CLI for the per-file mutation-testing ratchet. It reads the last Stryker run's JSON report and either checks it against the committed baseline file or, with `--update`, records improvements and new files. It does not run Stryker itself, so the check is cheap and a CI job can run the mutation step and the gate separately.

Invoked via `npm run test:mutation:check` (check) and `npm run test:mutation:baseline` (`--update`).

## Key elements
This is a top-level script with no exports. Its flow:

- **`update` flag**: `process.argv.includes('--update')`.
- **Report loading**: `readReport()` yields the current per-file scores. If it throws, the script prints the message and exits 2.
- **No baseline yet**:
  - A plain check prints a notice and exits 0, writing nothing.
  - `--update` writes the first baseline from `nextBaseline(current)` and exits 0.
- **Partial-run guard**: with `--update`, if `missingFromReport` finds baseline files absent from the report, the script refuses to write and exits 1. It lists up to 5 of the missing files.
- **Comparison and output**:
  - `compareToBaseline` gives a verdict per file: `held`, `improved`, `new` or `removed`.
  - Improved files and removed files are always printed, even on a passing run.
  - New files are announced as "recorded" only under `--update`.
- **Failure handling**:
  - `formatRegressions` builds the text for files that fell below baseline.
  - `formatUnrecorded` builds the text for files with no baseline entry. It is skipped under `--update`.
  - If either text is non-empty, the script prints it to stderr and exits 1.
- **Success path**: with `--update`, it writes `nextBaseline(current, baseline)`. It then prints a summary line of held, improved, new and removed counts, with 0 regressed.

## Relationships
All logic comes from `./baseline` (`scripts/mutation/baseline.ts`). This file imports `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `readBaseline`, `readReport`, `writeBaseline` and `MUTATION_BASELINE_PATH`. It handles only argument parsing, ordering, console output and exit codes.

## Notes
- **Exit codes**:
  - 0: fine, including a plain check with no baseline file.
  - 1: a regression, a file with no baseline entry (without `--update`), or a refused partial update.
  - 2: no report to read.
- **First baseline is deliberate.** It is only written with `--update`. Otherwise a one-file `--mutate` run on a fresh clone could record a one-file baseline that every later full run fails against.
- **Regressions under `--update`.** The script still rewrites the baseline but exits 1. `nextBaseline(current, baseline)` keeps the higher of the two scores, so a regressed file keeps its old baseline and stays failing until fixed.
- **New files fail a plain check.** A file with no baseline entry fails until it is recorded with `--update`.
- **Partial runs.** To re-baseline a narrower scope, run a full `npm run test:mutation` first, or deliberately delete the baseline file.
- **Report source.** The report is written by the `json` reporter in `stryker.config.json`.

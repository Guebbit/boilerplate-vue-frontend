---
source: scripts/mutation/check-baseline.ts
source_sha256: 58719b23bb2fc8a77f01ddfe02e1174c3232ba10e70833305cfeb026ef70bf5f
context_sha256: 04bc6b0817d9512788363332c31c549ec9a2c3c148c4d5815ac9445ef18302d5
generated_at: 2026-12-19T06:05:09.379099+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/check-baseline.ts

## Purpose
CLI entry point for the per-file mutation-score ratchet. It reads the Stryker JSON report from the last run, compares each file's score against the committed baseline file, and fails if any file regressed. It deliberately does not run Stryker itself, so the gate is cheap and a CI job can split the run and the check across steps.

## Key elements
This is a top-level script with no exports. It runs straight through, using helpers from `./baseline`.

- **Flags**
  - `--update` records improvements and new files.
  - `--diff` is for a pull request's partial run. A file with no baseline entry passes, but a regression still fails.
- **Report loading**: `readReport()` supplies the current scores. If it throws, the script prints the error and exits 2.
- **First-baseline handling**: if no baseline file exists:
  - A plain check logs a message and exits 0, recording nothing.
  - `--update` writes the first baseline from the current run.
- **Partial-run guard**: with `--update`, if `missingFromReport` finds baseline files absent from the report, the script refuses to write and exits 1. This stops a `--mutate` run from erasing the ratchet's memory.
- **Verdicts**: `compareToBaseline` classifies each file as `held`, `improved`, `new` or `removed`. The script prints improved and removed files even on a passing run. With `--update` it also prints new files.
- **Failure conditions**:
  - `formatRegressions` reports files that fell below their baseline.
  - `formatUnrecorded` reports files with no baseline entry. It is skipped under `--update` and `--diff`.
  - Either one makes the run exit 1.
- **Writing**: `writeBaseline(nextBaseline(current, baseline))` runs under `--update`. It also runs when the run is failing, and `nextBaseline` keeps the higher score, so a regressed file keeps its old baseline.
- **Summary line**: on success it prints counts of held, improved, new and removed files, with 0 regressed.

## Relationships
- Depends entirely on `scripts/mutation/baseline.ts`. That module supplies `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `readBaseline`, `readReport`, `writeBaseline` and `MUTATION_BASELINE_PATH`. All comparison, formatting and file I/O live there. This file only handles argument parsing, control flow and exit codes.
- It is invoked via the `test:mutation:check` and `test:mutation:baseline` npm scripts.

## Notes
- **Exit codes**: 0 is fine, including a plain check with no baseline file. 1 means a regression, an unrecorded file (without `--update`), or a refused partial update. 2 means no report could be read.
- **First baseline**: it is only written deliberately, with `--update`. This prevents a one-file run on a fresh clone from becoming the baseline.
- **Unrecorded files**: without `--update` or `--diff`, a `new` file fails the check, so it cannot pass silently.
- **Visible movement**: improvements and removals are printed even on success, so a passing run is distinguishable from a check that did not run.
- **Execution order**: the module runs at import time and calls `process.exit`, so it is not importable as a library.

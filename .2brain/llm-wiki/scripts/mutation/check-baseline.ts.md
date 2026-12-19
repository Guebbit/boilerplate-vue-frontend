---
source: scripts/mutation/check-baseline.ts
source_sha256: 58719b23bb2fc8a77f01ddfe02e1174c3232ba10e70833305cfeb026ef70bf5f
context_sha256: 04bc6b0817d9512788363332c31c549ec9a2c3c148c4d5815ac9445ef18302d5
generated_at: 2026-12-19T04:26:39.990324+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/check-baseline.ts

## Purpose
CLI for the per-file mutation-testing ratchet. It reads the last Stryker JSON report, compares each file's score to the committed baseline file, and fails if any file regressed. It does not run Stryker itself, so the check is cheap and a CI job can split the run and the gate into separate steps. It is run via `npm run test:mutation:check` and `npm run test:mutation:baseline`.

## Key elements
This is a top-level script with no exports. It runs straight through:

- **Flags**: `--update` records improvements and new files. `--diff` grades a pull request's partial report, so a file with no baseline entry passes but a regression still fails.
- **Report load**: `readReport()` supplies the current scores. If it throws, the script prints the message and exits 2.
- **First-baseline guard**: if no baseline exists, a plain check prints a notice and exits 0 without writing anything. With `--update` it writes the first baseline from the current run.
- **Partial-run guard**: with `--update`, if `missingFromReport` finds baseline files absent from the report, it refuses to write and exits 1. This stops a `--mutate` run from erasing the ratchet's memory.
- **Reporting**: it logs each improved file (old and new score) and each file no longer mutated. Under `--update` it also logs newly recorded files. It ends with a summary of held, improved, new, removed and 0 regressed.
- **Failure**: `formatRegressions` and `formatUnrecorded` produce the error text. If either is non-empty the script exits 1. Under `--update` it first writes `nextBaseline(current, baseline)`.

## Relationships
All logic lives in `scripts/mutation/baseline.ts`. This file imports these from it:

- `compareToBaseline`
- `missingFromReport`
- `formatRegressions`
- `formatUnrecorded`
- `nextBaseline`
- `readBaseline`
- `readReport`
- `writeBaseline`
- `MUTATION_BASELINE_PATH`

This file only handles argument parsing, ordering, output and exit codes.

## Notes
- **Exit codes**:
  - 0: fine, including a plain check with no baseline file.
  - 1: a regression, a file with no baseline entry (without `--update` or `--diff`), or a refused partial update.
  - 2: no report to read.
- **Unrecorded new files**: a plain check fails on a file with no baseline entry. `--update` and `--diff` skip this check.
- **Regressions under `--update`**: the baseline is still rewritten, but `nextBaseline` keeps the higher score. A regressed file keeps its old baseline and stays failing until it is fixed.
- **Output on passing runs**: improvements and removals are printed even when the run passes, so the ratchet is visibly working.

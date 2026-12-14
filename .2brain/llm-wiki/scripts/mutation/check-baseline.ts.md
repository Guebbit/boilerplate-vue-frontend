---
source: scripts/mutation/check-baseline.ts
source_sha256: 35225ff3bc7ceaf643c63a26956a440b265d3a9a667cf70d3490ff096802e4cc
context_sha256: 04bc6b0817d9512788363332c31c549ec9a2c3c148c4d5815ac9445ef18302d5
generated_at: 2026-12-14T07:57:27.640602+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/check-baseline.ts

## Purpose
CLI for the per-file mutation-score ratchet. It reads the last Stryker run's JSON report and either checks it against the committed baseline file or, with `--update`, records improvements and new files. It does not run Stryker itself, so the check is cheap and a CI job can split the run and the gate across steps.

Invoked via `npm run test:mutation:check` (check) and `npm run test:mutation:baseline` (`--update`).

## Key elements
This file is a top-level script with no exports. All logic lives in `./baseline`; this file wires it together:

- **`update` flag**: `--update` in `process.argv`.
- **`readReport()`**: loads the current per-file scores. On failure it prints the error and exits 2.
- **`readBaseline()` / `compareToBaseline()`**: load the baseline and give each file a verdict: `held`, `improved`, `new` or `removed`.
- **No-baseline branch**: a plain check exits 0 and records nothing. `--update` writes the first baseline via `nextBaseline(current)`.
- **Partial-run guard**: with `--update`, if `missingFromReport()` finds baseline files absent from the report, the script refuses to write, lists up to 5 of them, and exits 1.
- **Reporting**: prints `improved`, `no longer mutated`, and (under `--update`) `new file recorded` lines, then a summary of held/improved/new/removed counts.
- **Failure handling**: `formatRegressions()` and `formatUnrecorded()` build the error text. Any regression, or any unrecorded new file in a plain check, exits 1.

## Relationships
Depends only on `scripts/mutation/baseline.ts`. It imports `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `readBaseline`, `readReport`, `writeBaseline` and `MUTATION_BASELINE_PATH` from it. It is the CLI layer: scoring, comparison, formatting and file I/O are all in `baseline.ts`.

## Notes
- Exit codes: `0` fine, `1` a regression, an unrecorded new file (without `--update`), or a refused partial update, `2` no report to read.
- A first baseline is only ever written on purpose, with `--update`. Otherwise a one-file `--mutate` run on a fresh clone could record a one-file baseline that later full runs fail against.
- With `--update`, a regression still rewrites the baseline, but via `nextBaseline(current, baseline)`, which keeps the higher score. The regressed file keeps its old baseline and the run still exits 1.
- New files are not reported as unrecorded under `--update`, because that run records them.
- Improvements and removals are printed even on passing runs, so the ratchet's movement stays visible.
- The success summary always ends with "0 regressed", because it is only reached after the failure exit.

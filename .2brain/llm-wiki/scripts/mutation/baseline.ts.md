---
source: scripts/mutation/baseline.ts
source_sha256: 8317932d6cd2e169d1760002bef0230a6c17eb33cf7f7f94a735d3c6b6774c60
context_sha256: ce613c9f6b0dcd4dc97c7c3c28ad899c27654d5a12f2a324492cb6ae78b69375
generated_at: 2026-12-24T23:27:24.960004+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose
Implements a per-file mutation-score ratchet on top of Stryker's JSON report. Stryker's thresholds are global only (`high`/`low`/`break`), so a strong file can hide a weak one in the pooled average. This file records each file's score in a committed baseline JSON file, then fails files that drop, locks in improvements, and records new files explicitly (including at `0`). Nothing here lowers a baseline automatically. Lowering one is a human decision made in a commit.

## Key elements
- `MUTATION_REPORT_PATH` (the Stryker JSON report under `reports/mutation/`) and `MUTATION_BASELINE_PATH` (the committed baseline at the repo root) are the input and output locations, relative to the repo root.
- `SCORE_TOLERANCE` (`1`) is a measurement error bar, not slack. Some mutants hang, and whether Stryker records them as timeouts (killed) or survivors depends on machine load.
- Types:
  - `MutationBaseline` has `generatedAt` and `files`, a map of file to percentage.
  - `FileVerdict` is `held | improved | regressed | new | removed`.
  - `FileComparison` holds `file`, optional `baseline` and `current`, and the `verdict`.
- `scoresFromReport(report)` computes per-file scores as a percentage rounded to two decimals.
  - `Killed` and `Timeout` count as killed.
  - `RuntimeError`, `CompileError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores `100`.
- `readReport(root)` reads and scores the Stryker report. It throws if the report is missing and tells the user to run `npm run test:mutation`.
- `readBaseline(root)` returns the committed baseline, or `undefined` if none exists.
- `writeBaseline(baseline, root)` writes JSON with 4-space indent and a trailing newline.
- `compareToBaseline(current, baseline?)` returns sorted per-file verdicts.
  - A file is `regressed` only if it falls below baseline by more than the tolerance.
  - It is `improved` if it is strictly above baseline.
  - It is `new` or `removed` if it appears on only one side.
- `missingFromReport(current, baseline?)` lists baseline files absent from the report. This guards against recording a partial run (e.g. `--mutate` on one file), which would drop the other files from the baseline.
- `nextBaseline(current, baseline?)` builds the baseline to commit. Each file takes `max(previous, current)`, so scores only go up. A regressed file keeps its old, higher value. New files are recorded at their first score.
- `formatUnrecorded(comparisons)` summarizes `new` files and tells the user to record them with `npm run test:mutation:baseline`. It returns `''` if there are none.
- `formatRegressions(comparisons)` summarizes `regressed` files with baseline and current scores, and points to the HTML mutation report. It returns `''` if there are none. The visible source cuts off partway through this function.

## Relationships
This is the shared library for the mutation scripts. The sibling files `check-baseline.ts`, `pull-report.ts`, `run-diff.ts` and `run-tests.ts` are listed as graph neighbors. I can't confirm from this file how each one uses it, but the exports here (report reading, comparison, next-baseline, formatting) are the pieces a check or update command needs. `tests/unit/scripts/mutation/baseline.spec.ts` tests it directly. The neighbor `src/ui/organisms/FormCard.vue` is a frontend component. This file's visible content doesn't reference it.

## Notes
- **Re-baselining:** when `mutate` changes, the mutant population changes and old and new scores are not comparable. Run `--update` in the same commit as the `mutate` change. Treat any other baseline rewrite as suspect in review.
- **Backend copy:** the backend has its own copy with the same shape plus a `MUTATION_PROFILES` scope. Nothing compares the two, so diff them by hand when you change this one.
- **`removed` verdict:** this is reported but isn't an error. A file leaving the `mutate` scope silently is how a weak file gets "fixed", so it is made visible.
- **`new` verdict:** a new file is not treated as a pass. The text says a plain check should not let it pass unremarked, and only `--update` accepts it into the record.
- **Partial runs:** running a partial mutation is fine. Only recording one is refused.

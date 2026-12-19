---
source: scripts/mutation/baseline.ts
generated_at: 2026-12-19T04:26:27.964056+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose
Implements a per-file mutation-score ratchet on top of Stryker. Stryker's thresholds are global only, so one pooled number lets strong files hide weak ones. This module records each file's score in a committed baseline JSON file. A drop below the recorded score fails the check, and improvements are locked in. It also holds the pure logic and I/O helpers that the mutation scripts share.

## Key elements
- `MUTATION_REPORT_PATH` (`reports/mutation/mutation.json`): where Stryker's JSON reporter writes. This is a generated report path, not a source file.
- `MUTATION_BASELINE_PATH` (`mutation-baseline.json`): the committed baseline's path, relative to the repo root.
- `SCORE_TOLERANCE` (`1`): the allowed drop, in percentage points, before a file counts as regressed. It is an error bar for timeout-vs-survivor races on a loaded machine, not slack.
- `MutationBaseline`, `FileVerdict` (`held | improved | regressed | new | removed`) and `FileComparison`: the data types.
- `scoresFromReport(report)`: turns a Stryker report into per-file percentages rounded to two decimals.
  - `Killed` and `Timeout` count as killed.
  - `RuntimeError`, `CompileError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
- `readReport(root)`: reads and scores the report. It throws, telling the user to run `npm run test:mutation`, if the report is missing.
- `readBaseline(root)`: returns the baseline, or `undefined` if none exists.
- `writeBaseline(baseline, root)`: writes JSON with 4-space indent and a trailing newline.
- `compareToBaseline(current, baseline?)`: returns a sorted `FileComparison[]` with one verdict per file across the union of baseline and current files.
- `missingFromReport(current, baseline?)`: lists baseline files absent from the report, which marks a partial run.
- `nextBaseline(current, baseline?)`: builds the baseline to commit. Each score is `max(previous, current)`, new files are recorded at their measured value (including 0), and `generatedAt` is refreshed.
- `formatUnrecorded(comparisons)`: message for `new` files that have no baseline entry. It returns an empty string if there are none.
- `formatRegressions(comparisons)`: message for `regressed` files. It returns an empty string if there are none. The shown source is truncated partway through this function's message, so its remaining behavior isn't documented here.

## Relationships
The neighbor files are the likely consumers of these exports, and their contents aren't shown here. `check-baseline.ts`, `pull-report.ts`, `run-diff.ts` and `run-tests.ts` sit in the same mutation script area. The comparison, update and formatting helpers here are what a baseline check or update flow would call. `tests/unit/scripts/mutation/baseline.spec.ts` is the unit test for this module. `src/ui/organisms/FormCard.vue` is a graph neighbor, but this file's content shows no direct interaction with it.

## Notes
- Baselines never go down automatically. Lowering one is a deliberate human edit with a reason in the commit.
- A regression keeps the old, higher value in `nextBaseline`, so the file keeps failing until it is genuinely fixed.
- Partial runs, such as `stryker run --mutate <one file>`, must not be recorded. `missingFromReport` exists to refuse them, because recording one would drop every other file from the baseline.
- A `new` file is never silently accepted. Only an explicit `--update` records it, so a file can't sit at 0% unnoticed.
- A `removed` file is reported but is not an error.
- Re-baseline with `--update` in the same commit that changes the `mutate` scope. At any other time, treat an unexplained baseline rewrite as a review concern.
- The backend has its own copy of this file. Nothing compares the two, so `diff` them by hand when changing this one.
- `current!` and `baseline!` in the formatters assume the matching verdict always has those scores.

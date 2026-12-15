---
source: scripts/mutation/baseline.ts
generated_at: 2026-12-15T05:17:11.439280+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose
Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global, so a strong file can hide a weak one in the average. This module records each file's score in a committed baseline JSON file and compares later runs against it. A drop fails the check, an improvement can be locked in, and a new file gets an explicit entry, even if that entry is `0`. Nothing here lowers a baseline automatically. Lowering one is a human decision made in a commit.

## Key elements
- `MUTATION_REPORT_PATH` is the path where Stryker's JSON reporter writes its report (`reports/mutation/mutation.json`, a generated output path).
- `MUTATION_BASELINE_PATH` is the committed baseline's path relative to the repo root (`mutation-baseline.json`, a data file the script reads and writes).
- `SCORE_TOLERANCE` (`1`) is the number of percentage points a file may fall below its baseline before it counts as regressed. It is a measurement error bar for mutants that hang and are recorded as either timeout or survivor depending on machine load. It is not slack.
- Types:
  - `MutationBaseline` holds `generatedAt` and a `files` map of path to score.
  - `FileVerdict` is `held`, `improved`, `regressed`, `new` or `removed`.
  - `FileComparison` holds the file, its baseline and current scores, and the verdict.
- `scoresFromReport(report)` computes a per-file percentage with two decimals.
  - `Killed` and `Timeout` count as killed.
  - `RuntimeError`, `CompileError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
- `readReport(root?)` reads and scores the Stryker report. It throws if the report is missing and tells the user to run `npm run test:mutation`.
- `readBaseline(root?)` returns the baseline, or `undefined` if none exists.
- `writeBaseline(baseline, root?)` writes JSON with 4-space indent and a trailing newline.
- `compareToBaseline(current, baseline?)` returns sorted per-file verdicts over the union of baseline and current files.
  - Regressed means `now < before - SCORE_TOLERANCE`.
  - Improved means `now > before`.
  - `removed` is reported rather than ignored.
- `missingFromReport(current, baseline?)` lists baseline files absent from a report. It is used to refuse recording a partial run.
- `nextBaseline(current, baseline?)` builds the baseline to commit. Each score is `max(previous, current)`, so scores only go up. It stamps a new `generatedAt`.
- `formatUnrecorded(comparisons)` summarizes `new` files, with guidance to record them via `npm run test:mutation:baseline`. It returns an empty string if there are none.
- `formatRegressions(comparisons)` summarizes `regressed` files with baseline and current scores. It points to the generated HTML mutation report for surviving mutants. It returns an empty string if there are none.

## Relationships
- `scripts/mutation/check-baseline.ts`, `pull-report.ts` and `run-tests.ts` are sibling scripts in the same mutation tooling directory. They are the likely consumers of these exports, such as the report reader, comparison and formatters. The visible content does not show how each one uses them.
- `tests/unit/scripts/mutation/baseline.spec.ts` is the unit test for this module.
- `src/ui/organisms/FormCard.vue` is listed as a graph neighbor. No interaction is visible in this file.

## Notes
- **Partial runs.** A partial run such as `stryker run --mutate '<file>'` produces a report with only that file. Recording it would drop every other file from the baseline. `missingFromReport` exists to refuse that.
- **Re-baselining.** When `mutate` changes, the population changes. The sanctioned way to re-record is `--update` in the same commit as the `mutate` change. Unexplained baseline rewrites should be questioned in review.
- **Regressions under `--update`.** `nextBaseline` keeps the old, higher value for a regressed file. A later `--update` therefore does not quietly re-baseline it.
- **New files.** A `new` verdict is treated as unverified, not as success. Recording it requires `--update`.
- **Backend copy.** The header says the backend has its own copy with the same shape, plus a `MUTATION_PROFILES` scope. Nothing compares the two, so `diff` them by hand when you change this one.

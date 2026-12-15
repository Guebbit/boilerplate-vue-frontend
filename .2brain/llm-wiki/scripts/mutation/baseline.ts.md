---
source: scripts/mutation/baseline.ts
generated_at: 2026-12-14T09:45:07.383425+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose
Implements a per-file mutation-score "ratchet" on top of Stryker's JSON report. Stryker's thresholds are global (`high`/`low`/`break`), so a strong file can mask a weak one in the pooled average. This module records each file's score in a committed baseline JSON file, fails files that drop below their record, locks in improvements, and records new files explicitly (including `0`).

## Key elements
- `MUTATION_REPORT_PATH` (`reports/mutation/mutation.json`) and `MUTATION_BASELINE_PATH` (`mutation-baseline.json`): the report location (where Stryker's `jsonReporter` writes) and the committed baseline location, both relative to the repo root. Neither file is checked in as source here. The report is a generated artifact, and the baseline is created by the `--update` flow.
- `SCORE_TOLERANCE` (`1`): a measurement error bar, not slack. Some mutants hang, and whether Stryker records them as a timeout (counted as killed) or as a survivor depends on machine load.
- `MutationBaseline`: `{ generatedAt, files }`, where `files` maps each file to its percentage score.
- `FileVerdict` and `FileComparison`: the verdicts `held | improved | regressed | new | removed`, plus the per-file comparison record.
- `scoresFromReport(report)`: converts a Stryker report into per-file percentages with two decimals. `Killed` and `Timeout` count as killed. `RuntimeError`, `CompileError` and `Ignored` are excluded from the denominator. A file with no viable mutants scores `100`.
- `readReport(root?)`: reads the Stryker report and throws a helpful error if it is missing.
- `readBaseline(root?)`: returns the committed baseline, or `undefined` if there is none.
- `writeBaseline(baseline, root?)`: writes the baseline as 4-space-indented JSON with a trailing newline.
- `compareToBaseline(current, baseline?)`: produces a sorted per-file verdict list. A file is `regressed` only if it falls below `baseline - SCORE_TOLERANCE`. It is `improved` if it is above the baseline. `removed` files are reported, not ignored.
- `missingFromReport(current, baseline?)`: lists baselined files that are absent from the report. This is used to refuse recording a partial run.
- `nextBaseline(current, baseline?)`: builds the baseline to commit using `max(before, current)` per file, so scores only go up. It stamps `generatedAt`.
- `formatUnrecorded(comparisons)`: message for `new` files that have no baseline entry. It returns an empty string if there are none.
- `formatRegressions(comparisons)`: message for `regressed` files, with baseline vs. current scores and a pointer to the generated HTML mutation report. It returns an empty string if there are none. The source continues past this point, so any further helpers are not covered here.

## Relationships
- The neighbors `check-baseline.ts`, `pull-report.ts` and `run-tests.ts` sit in the same `scripts/mutation/` directory. They are presumably the scripts that use these helpers, but their contents are not visible here.
- `tests/unit/scripts/mutation/baseline.spec.ts` is the unit test for this module.
- The header comments refer to the npm scripts `test:mutation` and `test:mutation:baseline`.
- `src/ui/organisms/FormCard.vue` is listed as a graph neighbor, but nothing in the visible content ties it to this file.

## Notes
- Nothing here lowers a baseline automatically. Lowering one is a deliberate human decision made in a commit.
- A partial run (e.g. `stryker run --mutate <one file>`) must not be recorded, because `nextBaseline` builds from the report's keys and would drop every other file. `missingFromReport` guards against this.
- Re-baselining with `--update` belongs in the same commit as any change to `mutate`, since the mutant population changes. Other baseline rewrites should be questioned in review.
- The backend repo has its own copy of this file, with an extra `MUTATION_PROFILES` scope. Nothing compares the two, so `diff` them by hand when you change one.

---
source: scripts/mutation/baseline.ts
generated_at: 2026-12-19T06:04:54.875430+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/baseline.ts

## Purpose
Implements a per-file mutation-score ratchet on top of Stryker. Stryker's `thresholds` are global only, so a strong file can hide a weak one in the pooled average. This module records each file's score in a committed baseline JSON file, then fails when a file drops, locks in improvements, and records new files explicitly (even at `0`). It never lowers a baseline on its own. Lowering one is a human decision made in a commit.

## Key elements
- `MUTATION_REPORT_PATH` (`reports/mutation/mutation.json`): the path where Stryker's JSON reporter writes its report. It is a generated output path, not a committed file.
- `MUTATION_BASELINE_PATH` (`mutation-baseline.json`): the path of the committed baseline, relative to the repo root.
- `SCORE_TOLERANCE` (`1`): allowed drop before a file counts as regressed. It is a measurement error bar for hanging mutants, which may be recorded as timeouts or survivors depending on machine load. It is not slack.
- Types: `MutationBaseline` (`generatedAt`, `files` map of percentages), `FileVerdict` (`held | improved | regressed | new | removed`) and `FileComparison`.
- `scoresFromReport(report)`: computes per-file percentage scores, rounded to two decimals.
  - `Killed` and `Timeout` count as killed.
  - `RuntimeError`, `CompileError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
- `readReport(root)`: reads and scores the Stryker report. It throws a helpful error if the report is missing.
- `readBaseline(root)`: returns the baseline, or `undefined` if none exists.
- `writeBaseline(baseline, root)`: writes the baseline as 4-space-indented JSON with a trailing newline.
- `compareToBaseline(current, baseline?)`: produces a sorted `FileComparison[]` over the union of baseline and current files.
  - `new`: the file has no baseline entry.
  - `removed`: the file is in the baseline but not in the run.
  - `regressed`: the score is below baseline minus `SCORE_TOLERANCE`.
  - `improved`: the score is above baseline.
  - `held`: everything else.
- `missingFromReport(current, baseline?)`: lists baseline files absent from the report. This guards against recording a partial run, which would drop other files from the baseline.
- `nextBaseline(current, baseline?)`: builds the baseline to commit. Each file takes `max(previous, current)`, so scores only go up. New files are recorded at their measured score, and `generatedAt` is set to now.
- `formatUnrecorded(comparisons)`: summary text for `new` files, or an empty string if there are none. It points to `npm run test:mutation:baseline`.
- `formatRegressions(comparisons)`: summary text for `regressed` files, showing baseline and current score, or an empty string if there are none. Its message refers readers to the generated HTML mutation report for surviving mutants. The visible source cuts off partway through this function.

## Relationships
The listed neighbors are the files in the dependency graph. The visible source shows no imports from them. It imports only `node:fs` and `node:path`. Based on the names, the CLI/orchestration scripts (`check-baseline.ts`, `pull-report.ts`, `run-diff.ts`, `run-tests.ts`) and the unit spec (`baseline.spec.ts`) probably consume these exports. That is not confirmed in the visible source.

## Notes
- Re-baselining: changing `mutate` changes the measured population. Run `--update` in the same commit as the `mutate` change, and question unexplained baseline rewrites in review.
- A regression keeps the old, higher value in `nextBaseline`, so the file stays failing until it is genuinely fixed.
- Partial runs, such as `stryker run --mutate <file>`, are fine to run but must not be recorded. Use `missingFromReport` to refuse them.
- A `new` file is not a pass. A plain check is meant to surface it, and only `--update` accepts it into the record.
- The backend has a separate copy of this module with a second scope, `MUTATION_PROFILES`. Nothing compares the two, so diff them by hand when you change this one.

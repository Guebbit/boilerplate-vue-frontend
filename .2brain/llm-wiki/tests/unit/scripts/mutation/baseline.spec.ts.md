---
source: tests/unit/scripts/mutation/baseline.spec.ts
generated_at: 2026-12-19T04:46:28.464815+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/baseline.spec.ts

## Purpose
Unit tests for `scripts/mutation/baseline.ts`, the per-file mutation-score ratchet used as a CI gate. The tests pin one asymmetry: improvements move the baseline up, regressions never move it down. They run against synthetic Stryker-shaped reports, so no real mutation run is needed.

## Key elements
- **Fixture helpers**
  - `report(...[file, statuses][])` builds a Stryker-style report.
  - `scores(...)` builds a per-file score map.
  - `baselineOf(...)` builds a `MutationBaseline` with a fixed `generatedAt`.
  - They take tuples instead of object literals, because path-string keys trip the naming-convention lint rule.
  - Named paths: `FILE`, `OTHER`, `NEWCOMER` (in the run but not the baseline) and `GONE` (in the baseline but not the run).
- **`scoresFromReport`**
  - Score is killed mutants as a percentage of viable ones.
  - `Timeout` counts as killed.
  - `CompileError`, `RuntimeError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
  - An all-survived file scores 0 and is still listed.
  - Files are scored independently.
- **`compareToBaseline`**
  - Verdicts are `regressed`, `improved`, `held`, `new` and `removed`.
  - A drop of up to `SCORE_TOLERANCE` is not a regression.
  - With no baseline, every file is `new`.
  - A comparison has the shape `{ file, current, verdict }`.
- **`nextBaseline` (the ratchet)**
  - Records improvements.
  - Keeps the higher value when a file regressed.
  - Records new files at their first score, including 0.
  - Drops files that are no longer mutated.
  - Is monotonic across repeated runs.
  - Stamps a parseable `generatedAt`.
- **`formatRegressions` / `formatUnrecorded`**
  - Both return `''` when there is nothing to report.
  - Otherwise they name the file and its scores to two decimals (e.g. `90.00`, `40.00`).
  - They point to `test:mutation:baseline` as the escape hatch.
  - `formatRegressions` also tells the reader to look at the mutation HTML report (the tests assert the message contains `reports/mutation/index.html`).
- **`missingFromReport` (partial-run guard)**
  - Returns the baseline files that a report omits.
  - Returns `[]` when the report covers the whole baseline, covers more than the baseline, or there is no baseline.

## Relationships
- Imports `SCORE_TOLERANCE`, `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `scoresFromReport` and the `MutationBaseline` type from `scripts/mutation/baseline.ts`, the only module under test.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a sibling spec in the same mutation-tooling area. This file doesn't import it or reference it directly.

## Notes
- A missing baseline entry is deliberately not a pass. `formatUnrecorded` exists so unrecorded files surface instead of slipping through.
- The tolerance is treated as a measurement error bar for the timeout/survivor race, not as slack.
- Running a partial mutation (`stryker run --mutate <one file>`) is fine, but recording one is not. Without the guard, the baseline would be rebuilt from those keys alone and a later full run would launder any regression in between.

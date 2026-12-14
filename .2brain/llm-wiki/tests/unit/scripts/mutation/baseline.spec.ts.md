---
source: tests/unit/scripts/mutation/baseline.spec.ts
generated_at: 2026-12-14T09:23:53.359084+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/baseline.spec.ts

## Purpose
Vitest unit tests for `scripts/mutation/baseline.ts`, the per-file mutation-score ratchet. Because the ratchet is a gate, its logic is pinned here against synthetic Stryker-shaped reports instead of a real mutation run. The core invariant is that improvements move the baseline up and regressions never move it down.

## Key elements
- **Fixture helpers** (built from tuples, to avoid file-path literal keys tripping the naming-convention lint rule):
  - `report(...[file, statuses][])` builds a Stryker-shaped report.
  - `scores(...)` builds a per-file score map.
  - `baselineOf(...)` builds a `MutationBaseline` with a fixed `generatedAt`.
  - Path constants: `FILE`, `OTHER`, `NEWCOMER` (not in the baseline), `GONE` (in the baseline, absent from the run).
- **`scoresFromReport` tests**
  - Score is killed mutants as a percentage of viable mutants.
  - `Timeout` counts as killed.
  - Non-viable statuses (`CompileError`, `RuntimeError`, `Ignored`) are excluded from the denominator.
  - A file with no viable mutants scores 100.
  - An all-survived file scores 0 and is still listed.
  - Files are scored independently.
- **`compareToBaseline` tests**
  - Verdicts are `regressed`, `improved`, `held`, `new` and `removed`.
  - A drop of up to `SCORE_TOLERANCE` is not a regression.
  - With no baseline, every file is `new`.
  - A `new` entry has the shape `{ file, current, verdict }`.
- **`nextBaseline` tests (the ratchet)**
  - Improvements are recorded.
  - A regression keeps the higher stored value.
  - New files are recorded at their first score, including 0.
  - Files no longer measured are dropped.
  - Repeated runs are monotonic: 90, then 95, then 20 ends at 95.
  - `generatedAt` is a parseable date.
- **`formatRegressions` tests**
  - Returns `''` when nothing regressed.
  - Otherwise names the file and both scores to two decimals (`90.00`, `40.00`).
  - Mentions the HTML mutation report path (`reports/mutation/index.html`, an output location the message points readers to, not a file in the repo) and `test:mutation:baseline`.
- **`formatUnrecorded` tests**
  - Returns `''` when every file has a baseline entry.
  - Otherwise names unrecorded files with their score.
  - Mentions `test:mutation:baseline`, so a genuine addition is not stuck failing.
- **`missingFromReport` tests (partial-run guard)**
  - Returns the baseline files absent from the report.
  - Returns `[]` when the report covers the whole baseline, covers more than it, or there is no baseline.

## Relationships
Imports `SCORE_TOLERANCE`, `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `scoresFromReport` and the `MutationBaseline` type from `scripts/mutation/baseline.ts`, and tests them directly. No other dependencies beyond `vitest`.

## Notes
- The tolerance exists as a measurement error bar for the timeout/survivor race. Without it, machine load would make the gate fail randomly.
- `missingFromReport` exists because recording a single-file `stryker run --mutate` report would drop every other baseline entry. The next full run would then re-record current scores and hide any regression in between. Running a partial mutation is fine. Recording one must be refused.
- A file that leaves the mutate scope is reported as `removed` rather than ignored, so reviewers can see it.

---
source: tests/unit/scripts/mutation/baseline.spec.ts
source_sha256: 547fd6e08117f35a0a5f765e7453402600d83251f68b56534c30ada7c8cfd602
context_sha256: aa704ab1be7bdf6b7bf36fda5454a0343d5bd2145d5ed1be7510bc7af77fd0d2
generated_at: 2026-12-25T00:00:34.179611+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/baseline.spec.ts

## Purpose
Unit tests for `scripts/mutation/baseline.ts`, the per-file mutation-score ratchet. Because the module is a CI gate, its logic must be correct. The tests pin one asymmetry: improvements raise the baseline, and regressions never lower it. They run against synthetic Stryker-shaped reports, so no real mutation run is needed.

## Key elements
- **Fixture helpers**
  - `report(...[file, statuses][])` builds a Stryker-style report.
  - `scores(...)` builds a per-file score record.
  - `baselineOf(...)` builds a `MutationBaseline` with a fixed `generatedAt`.
  - All three take tuples instead of object literals, because path-string keys trip the naming-convention lint rule.
  - Shared path constants: `FILE`, `OTHER`, `NEWCOMER` (in the run, not in the baseline) and `GONE` (in the baseline, not in the run).
- **`scoresFromReport`**
  - Score is killed mutants as a percentage of viable ones.
  - `Timeout` counts as killed.
  - `CompileError`, `RuntimeError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
  - An all-survived file scores 0 and is kept in the output.
  - Files are scored independently.
- **`compareToBaseline`**
  - Verdicts are `regressed`, `improved`, `held`, `new` and `removed`.
  - A drop of up to `SCORE_TOLERANCE` is not a regression.
  - With no baseline, every file is `new`.
  - A file that left the mutate scope is reported as `removed`, not ignored.
- **`nextBaseline` (the ratchet)**
  - Improvements are recorded.
  - A regressed file keeps its higher value.
  - New files are recorded at their first score, including 0.
  - Files no longer mutated are dropped.
  - Scores are monotonic across repeated runs.
  - `generatedAt` is a parseable timestamp.
- **`formatRegressions`**
  - Returns `''` when nothing regressed.
  - Otherwise the message names the file and both scores (formatted `90.00`, `40.00`).
  - It points the reader to the mutation HTML report and the `test:mutation:baseline` escape hatch.
- **`formatUnrecorded`**
  - Returns `''` when every file has a baseline entry.
  - Otherwise it names the new file and its score, and mentions `test:mutation:baseline` so a genuine addition isn't stuck failing.
- **`missingFromReport` (partial-run guard)**
  - Lists baseline files absent from the report.
  - Returns `[]` when the report covers the whole baseline, covers more than the baseline, or there is no baseline.

## Relationships
- Imports `SCORE_TOLERANCE`, `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `scoresFromReport` and the `MutationBaseline` type from `scripts/mutation/baseline.ts`. That module is the only code under test.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a neighbouring spec in the mutation tooling tests. This file does not import it or interact with it directly.

## Notes
- The `missingFromReport` guard exists so that a partial run (e.g. `stryker run --mutate <one file>`) can be run freely but never recorded. Recording one would drop the other files from the baseline. The next full run would then re-record current scores as the baseline, hiding any regression in between.
- The tolerance is described as a measurement error bar for the timeout/survivor race, not slack. Without it the gate would fail on machine load.
- The test "KEEPS the higher value when a file regressed" is called out as the most important case. Without it, `--update` would launder every drop.

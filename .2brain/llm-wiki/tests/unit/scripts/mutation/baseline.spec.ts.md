---
source: tests/unit/scripts/mutation/baseline.spec.ts
source_sha256: 547fd6e08117f35a0a5f765e7453402600d83251f68b56534c30ada7c8cfd602
context_sha256: aa704ab1be7bdf6b7bf36fda5454a0343d5bd2145d5ed1be7510bc7af77fd0d2
generated_at: 2026-12-24T04:28:29.036111+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/baseline.spec.ts

## Purpose
Unit tests for `scripts/mutation/baseline.ts`, the per-file mutation-score ratchet. Because the ratchet is a gate, its logic is pinned directly. The core rule is that improvements raise the baseline and regressions never lower it. Tests run against synthetic Stryker-shaped reports, so no real mutation run is needed.

## Key elements
- **Fixture helpers**
  - `report(...[file, statuses][])` builds a Stryker-like report.
  - `scores(...)` builds a per-file score record.
  - `baselineOf(...)` builds a `MutationBaseline` with a fixed `generatedAt`.
  - They use tuples instead of object literals because file-path keys would trip the naming-convention lint rule.
- **Path constants:** `FILE`, `OTHER`, `NEWCOMER` (in the run, not in the baseline) and `GONE` (in the baseline, not in the run).
- **`scoresFromReport`**
  - Score is killed as a percentage of viable mutants.
  - `Timeout` counts as killed.
  - Non-viable statuses (`CompileError`, `RuntimeError`, `Ignored`) are excluded from the denominator.
  - A file with no viable mutants scores 100.
  - An all-survived file scores 0 and is still listed.
  - Files are scored independently.
- **`compareToBaseline`**
  - Verdicts are `regressed`, `improved`, `held`, `new` and `removed`.
  - A drop within `SCORE_TOLERANCE` is not a regression.
  - With no baseline, every file is `new`.
- **`nextBaseline`**
  - Records improvements and new files, including a new file at 0.
  - Keeps the higher value on regression.
  - Drops files no longer mutated.
  - Is monotonic across repeated runs.
  - Stamps a parseable `generatedAt`.
- **`formatRegressions`**
  - Returns `''` when nothing regressed.
  - Otherwise names the file and both scores (formatted like `90.00`).
  - Mentions `reports/mutation/index.html` and `test:mutation:baseline`.
- **`formatUnrecorded`**
  - Returns `''` when every file has a baseline entry.
  - Otherwise names the new file and its score.
  - Points to `test:mutation:baseline`.
- **`missingFromReport`**
  - Partial-run guard that lists baseline files absent from the report.
  - Returns `[]` when the report covers the baseline, covers more than it, or there is no baseline.

## Relationships
- Imports `SCORE_TOLERANCE`, `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `scoresFromReport` and the `MutationBaseline` type from `scripts/mutation/baseline.ts`. That file is the only code under test.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is a neighbor in the graph, but this file has no visible interaction with it.

## Notes
- The tolerance is a measurement error bar for the timeout/survivor race, not slack. Without it the gate would fail on machine load.
- A missing baseline entry is not a pass. `formatUnrecorded` exists so new files are surfaced.
- Partial runs, such as `stryker run --mutate <one file>`, are fine to run. Recording one is what must be refused, because it would drop other files from the baseline and let later full runs launder regressions.
- A widened `mutate` scope is a re-baselining, not a partial run. New files arrive as `new` and are not blocked.
- Files that leave the mutate scope are reported as `removed` instead of being ignored, so a reviewer can see them.

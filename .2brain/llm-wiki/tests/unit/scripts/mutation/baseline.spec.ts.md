---
source: tests/unit/scripts/mutation/baseline.spec.ts
source_sha256: 547fd6e08117f35a0a5f765e7453402600d83251f68b56534c30ada7c8cfd602
context_sha256: 04bc6b0817d9512788363332c31c549ec9a2c3c148c4d5815ac9445ef18302d5
generated_at: 2026-12-15T05:39:45.732912+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/baseline.spec.ts

## Purpose
Unit tests for `scripts/mutation/baseline.ts`, the per-file mutation-score ratchet used as a gate. The tests pin the central asymmetry: improvements move the baseline up, regressions never move it down. They run against synthetic Stryker-shaped reports, so no real mutation run is needed.

## Key elements
- **Fixture helpers**
  - `report(...[file, statuses][])` builds a Stryker-like report.
  - `scores(...)` builds a per-file score map.
  - `baselineOf(...)` builds a `MutationBaseline` with a fixed `generatedAt`.
  - Fixtures use tuples instead of object literals because file-path keys would trip the naming-convention lint rule.
  - Shared path constants: `FILE`, `OTHER`, `NEWCOMER` (measured but not in the baseline) and `GONE` (in the baseline but no longer measured).
- **`scoresFromReport`**
  - Score is killed as a percentage of viable mutants.
  - `Timeout` counts as killed.
  - Non-viable statuses (`CompileError`, `RuntimeError`, `Ignored`) are excluded from the denominator.
  - A file with no viable mutants scores 100.
  - An all-survived file scores an explicit 0.
  - Files are scored independently.
- **`compareToBaseline`**
  - Produces a verdict per file: `regressed`, `improved`, `held`, `new` or `removed`.
  - A drop within `SCORE_TOLERANCE` is not a regression.
  - With no baseline, every file is `new`.
- **`nextBaseline` (the ratchet)**
  - Records improvements and records new files at their first score, including 0.
  - Keeps the higher value on a regression.
  - Drops files no longer mutated.
  - Is monotonic across repeated runs.
  - Stamps a parseable `generatedAt`.
- **`formatRegressions`**
  - Returns `''` when nothing regressed.
  - Otherwise names the file and both scores, formatted to two decimals.
  - Points to the mutation HTML report and the `test:mutation:baseline` escape hatch.
- **`formatUnrecorded`**
  - Returns `''` when every file has a baseline entry.
  - Otherwise names the new file and its score, and mentions `test:mutation:baseline`.
- **`missingFromReport`**
  - The partial-run guard. It lists baseline files absent from the report.
  - It returns `[]` when the report covers the whole baseline, covers more than the baseline, or there is no baseline.

## Relationships
Tests the exports of `scripts/mutation/baseline.ts`: `SCORE_TOLERANCE`, `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `scoresFromReport` and the `MutationBaseline` type. It has no other dependencies beyond `vitest`.

## Notes
- A partial report (for example `stryker run --mutate <one file>`) must not be recorded. Doing so would drop the other baseline entries, and the next full run would re-record current scores as the baseline, hiding any regression in between. Running a partial mutation is fine, and the guard blocks only recording one.
- The tolerance is described as a measurement error bar for the timeout/survivor race, not slack. It exists so the gate does not fail on machine load.
- A file that leaves the mutate scope is reported as `removed` rather than ignored, so a reviewer can see it.
- A file missing from the baseline is not a pass. `formatUnrecorded` surfaces it, and the escape hatch means a genuine addition is not stuck failing.

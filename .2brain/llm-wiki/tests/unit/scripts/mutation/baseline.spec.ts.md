---
source: tests/unit/scripts/mutation/baseline.spec.ts
source_sha256: 547fd6e08117f35a0a5f765e7453402600d83251f68b56534c30ada7c8cfd602
context_sha256: 04bc6b0817d9512788363332c31c549ec9a2c3c148c4d5815ac9445ef18302d5
generated_at: 2026-12-14T12:40:02.482535+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/baseline.spec.ts

## Purpose
Unit tests for `scripts/mutation/baseline.ts`, the per-file mutation-score ratchet used as a gate. The tests pin its central asymmetry: improvements move the baseline up, and regressions never move it down. They run against synthetic Stryker-shaped reports instead of a real mutation run, so they stay fast enough to actually be run.

## Key elements
- **Fixture helpers** (built from `[file, value]` tuples to avoid naming-convention lint errors on path-like object keys):
  - `report(...)` builds a Stryker-shaped report.
  - `scores(...)` builds a per-file score map.
  - `baselineOf(...)` builds a `MutationBaseline` with a fixed `generatedAt`.
  - Constants `FILE`, `OTHER`, `NEWCOMER` and `GONE` name the paths used in the cases.
- **`scoresFromReport`**:
  - Score is killed mutants as a percentage of viable mutants.
  - `Timeout` counts as killed.
  - `CompileError`, `RuntimeError` and `Ignored` are excluded from the denominator.
  - A file with no viable mutants scores 100.
  - An all-survived file scores 0 and is kept in the output.
  - Files are scored independently.
- **`compareToBaseline`** returns one comparison per file, with a verdict of `regressed`, `held`, `improved`, `new` or `removed`.
  - A drop larger than `SCORE_TOLERANCE` is a regression. A drop within it is not.
  - A file missing from the baseline is `new`. A baseline file missing from the scores is `removed`.
  - With no baseline, every file is `new`.
- **`nextBaseline`** is the ratchet itself.
  - It records improvements and keeps the higher value when a file regressed.
  - New files are recorded at their first score, including 0.
  - Files no longer mutated are dropped.
  - The result is monotonic across repeated runs.
  - `generatedAt` is a parseable timestamp.
- **`formatRegressions`** returns `''` when nothing regressed. Otherwise the message names the file and both scores to two decimals, and points to the Stryker HTML report (a path ending in `index.html`) and `test:mutation:baseline`.
- **`formatUnrecorded`** returns `''` when every file has an entry. Otherwise it names the unrecorded file and its score, and mentions `test:mutation:baseline`.
- **`missingFromReport`** is the partial-run guard.
  - It lists baseline files absent from the report.
  - It returns `[]` when the report covers the whole baseline, covers more than the baseline, or there is no baseline.

## Relationships
Imports `SCORE_TOLERANCE`, `compareToBaseline`, `missingFromReport`, `formatRegressions`, `formatUnrecorded`, `nextBaseline`, `scoresFromReport` and the `MutationBaseline` type from `scripts/mutation/baseline.ts`. That module is the only file under test here. The spec runs on vitest.

## Notes
- The `--update` and `test:mutation:baseline` escape hatch is expected to be refused for partial reports. A `--mutate`-restricted run would otherwise rebuild the baseline from a few keys, and the next full run would re-record current scores as if they had always been the baseline. That would launder any regression in between.
- The tolerance is described as an error bar for the timeout/survivor race, not as slack. A drop of exactly `SCORE_TOLERANCE` must not count as a regression.
- A missing baseline entry is deliberately not a pass: `formatUnrecorded` exists so that new files fail until recorded.
- Files that leave the `mutate` scope are reported as `removed` rather than ignored, so a reviewer can see them.

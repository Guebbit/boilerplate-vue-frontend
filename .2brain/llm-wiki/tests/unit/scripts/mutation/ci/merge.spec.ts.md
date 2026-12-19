---
source: tests/unit/scripts/mutation/ci/merge.spec.ts
source_sha256: d18cbfff789234d643e48e55003df6c088623a9d471e27250c0693a1b829e59c
context_sha256: f7865ca8fdcba43544fc44f9e9fa6ad7d394db1b80d8d7b8b955be8a8c6e8c56
generated_at: 2026-12-19T04:46:56.199854+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/ci/merge.spec.ts

## Purpose
Vitest unit tests for `scripts/mutation/ci/merge.ts`, which folds the Stryker reports from a GitHub mutation-testing sweep's shards into a single report. Fixtures are hand-built, minimal Stryker reports. In a sliced file's report, every mutant is present, and the mutants in other slices are marked `Ignored` with `SLICE_IGNORE_REASON`.

## Key elements
- **Fixture helpers**
  - `FILE` and `SCOPE`: a single 40-line fixture file (named by `FILE`).
  - `slice(from, to)`: builds a slice of that file.
  - `shard(name, ...units)`: builds a `CiShard`.
  - `mutant(...)`: builds a mutant. A mutant with status `Ignored` gets the slice-ignorer reason.
  - `report(...)`: builds a report with one test file.
  - `reportOf(...)`: builds a multi-file report.
  - `halves()`: builds two shard reports, one per half of the file (lines 1–20 and 21–40). Each half numbers its tests from `'0'`.
  - `mutantsOf` and `testName`: read helpers for assertions.
- **`incompleteFiles`**
  - A file counts as covered by its whole unit, or by slices in any order.
  - A file with a gap, or one that no shard touched, is flagged.
- **`mergeReports`**
  - Takes each mutant once, from the slice that ran it.
  - Keeps the first result when an edge node was run by both neighbouring slices.
  - Re-keys test ids that two reports numbered the same.
  - Leaves out an incomplete file instead of scoring a subset. This includes a file whose mutants were all skipped, even if the plan says its shard finished.
  - Drops the first shard's `config`.
- **`overlayReport`**
  - Takes files the partial run measured from the partial report, and all other files from the whole report.
  - Keeps `coveredBy` pointing at the right test when both reports use test id `0`.
  - Gives every mutant a unique id.
- **`carryOver`**
  - Keeps previous-report files that are in scope and not covered by a finished shard.
  - Drops covered files, so a file that now has no mutants leaves no stale result.
  - Drops files that left the scope.
  - Keeps an incomplete file, which is one absent from `covered`, with its last result.
  - Layering `carryOver` under `overlayReport` gives a whole report.
- **`renderHtml`**
  - Swaps the report into Stryker's HTML template at the `app.report = …` line, escaping `</script>` as `"<"+"/script>"`.
  - Throws an error mentioning `app.report` if the template doesn't contain that line.
- **`tally` and `formatSummary`**
  - `tally` computes the score as the ratchet does: `Timeout` counts as killed and `Ignored` is excluded. The test expects a score of 50 and per-status counts.
  - `formatSummary` lists the files that could not be measured, along with a "No finished shard produced a score" message.

## Relationships
- Tests `scripts/mutation/ci/merge.ts`, whose exports are `carryOver`, `formatSummary`, `incompleteFiles`, `mergeReports`, `overlayReport`, `renderHtml` and `tally`, plus the `ShardReport` and `StrykerReport` types.
- Imports `SLICE_IGNORE_REASON` from `scripts/mutation/ci/slice-ignorer.ts` to mark the other slices' mutants as ignored.
- Imports the `CiShard`, `ScopeFile` and `Unit` types from `scripts/mutation/ci/waves.ts` to build the shard plans. The sibling spec `waves.spec.ts` tests that module's behavior.
- `scripts/mutation/ci/cli.ts` is a graph neighbor. Nothing in this file references it.

## Notes
- Stryker numbers tests per run, so the same id in two reports can mean different tests. Several tests exist to check that ids are re-keyed on merge.
- Both `mergeReports` and `incompleteFiles` judge completeness from the shard plan, meaning the slices that were scheduled. The test for a file whose mutants were all skipped shows `mergeReports` also checks the report contents, not just the plan.

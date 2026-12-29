---
source: scripts/mutation/ci/merge.ts
source_sha256: 697d302a59ae949864db81906278168e1ad816fab87a3e76a94156bfb88c7f36
context_sha256: cc4d68548b066dd29227ffee820961aaff222b0febae8d3d8d1a146734c1da90
generated_at: 2026-12-29T05:04:00.587076+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/merge.ts

## Purpose
Folds the Stryker reports from every shard of a GitHub mutation-testing sweep into one report: one HTML page, one `mutation.json` for the ratchet, and one run-page summary. It also overlays a local partial run onto a whole report, and trims the previous report down so a sweep can lay its shards over it.

## Key elements
- `StrykerReport`, `ShardReport`, `MergeResult` (exported types): the subset of Stryker's report schema the file reads and writes, a finished shard (its `CiShard` plan entry plus its report), and the merge output (`report` plus `incomplete` file list).
- `incompleteFiles(scope, finished)`: returns scope files whose line ranges are not fully covered by the finished shards. It judges by line ranges, not report contents, because Stryker omits files that have no mutants.
- `mergeReports(finished, scope)`: the main merge. It does the following:
  - Re-keys tests across reports.
  - Collects each file's mutants.
  - Drops incomplete files.
  - Renumbers mutant ids.
  - Remaps `coveredBy` and `killedBy`.
  - Keeps the first report's top level, minus `config`.
  - Returns the merged report and a sorted `incomplete` list.
- `overlayReport(whole, partial)`: the partial run's files replace the whole report's entries. Other files are kept, and ids are renumbered. `npm run mutation` runs it after a diff run.
- `carryOver(previous, mutable, covered)`: keeps only files that are still in scope and not fully covered by a finished shard. Files that were covered or have left the scope are dropped.
- Internal helpers:
  - `mutantKey`: identifies a mutant by mutator, replacement and location.
  - `skippedBySlice`: detects mutants ignored for a slice.
  - `mergeTests`: re-keys tests by file, name and start line.
  - `collectMutants` and `record`: gather each file's mutants into the `ran` and `seen` maps.
- The file continues past the part shown here. It has code that builds Stryker's HTML page around the merged report, but that part isn't covered on this page.

## Relationships
- `slice-ignorer.ts`: supplies `SLICE_IGNORE_REASON`. A mutant with status `Ignored` and that reason is treated as run by another slice's report.
- `waves.ts`: supplies the `CiShard` and `ScopeFile` types and `spanOf`, which turns a unit into a line span for coverage checks. `tests/unit/scripts/mutation/ci/waves.spec.ts` is a neighbor, but this file does not import it.
- `tests/unit/scripts/mutation/ci/merge.spec.ts`: the unit tests for this module.
- `cli.ts` and `run-tests.ts` (in `scripts/mutation`) sit next to this file in the graph. Nothing in the visible code shows how they call it.

## Notes
- A mutant takes the result of whichever report actually ran it. Slice reports list every mutant of the file, and the ones belonging to other slices are marked with `SLICE_IGNORE_REASON`.
- When a node crosses a slice edge, both neighbouring slices run it. The first report wins, so `finished` must be passed in a stable order.
- Test ids are numbered per report by Stryker. They are re-keyed by `file|name|line`, and an unknown id is left unchanged.
- A file is left out of the merged report entirely, rather than given a partial score, in two cases. Either some part of it was not covered by a finished shard, or a mutant was seen but never run (`ran.size < seen.size`).
- `overlayReport` passes `[partial, whole]` to `mergeTests`. A test known to both reports therefore keeps its newer entry from the partial run.
- `carryOver` drops a file that a finished shard covered even if that file now has no mutants.

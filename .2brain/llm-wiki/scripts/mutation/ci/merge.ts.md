---
source: scripts/mutation/ci/merge.ts
source_sha256: 697d302a59ae949864db81906278168e1ad816fab87a3e76a94156bfb88c7f36
context_sha256: a2f61f131dd1469a799c2045ec7dbc72df048d21de1f8695c2359b3846294ee3
generated_at: 2026-12-19T06:05:45.884463+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/merge.ts

## Purpose
Folds the Stryker reports from every shard of a GitHub mutation sweep into one report: one HTML page, one merged JSON report for the ratchet, and one run-page summary. It also overlays a local partial run onto a whole report, and trims the previous report down so a sweep can lay its shards over it.

## Key elements
- `StrykerReport`, `ShardReport`, `MergeResult`: exported types. `StrykerReport` is the subset of Stryker's `mutation-testing-report-schema` that this file reads and writes. `ShardReport` pairs a `CiShard` plan entry with its report. `MergeResult` holds the merged report and the list of incomplete files.
- `incompleteFiles(scope, finished)`: returns the scope files that finished shards did not fully cover. It judges coverage by line ranges (via `spanOf`), not by report contents. Stryker omits files that have no mutants, so a missing file can't be read as a failure.
- `mergeReports(finished, scope)`: the main merge.
  - Each mutant takes the result of the first report that actually ran it.
  - Mutant ids are renumbered and `coveredBy`/`killedBy` are remapped.
  - Incomplete files are left out of the result.
  - The top-level fields come from the first report, minus its `config`.
- `overlayReport(whole, partial)`: replaces the files the partial run measured and keeps every other file from the whole report. This is what `npm run mutation` does after a diff run. Ids are renumbered.
- `carryOver(previous, mutable, covered)`: keeps the previous report's files that are still in scope and were not fully covered by a finished shard. It drops files a shard covered (even if they now have no mutants) and files that left the scope.
- Internal helpers:
  - `mutantKey`: identifies a mutant by mutator, replacement and location.
  - `skippedBySlice`: detects mutants marked `Ignored` with `SLICE_IGNORE_REASON`.
  - `mergeTests`: re-keys tests by file, name and start line, and returns a `remap` function.
  - `collectMutants` and `record`: gather each file's `ran` and `seen` mutant maps.
- The file also has an HTML-related export that begins at the end of the visible content. Its doc says it embeds the merged report in Stryker's own HTML page, taken from a shard.

## Relationships
- `slice-ignorer.ts`: supplies `SLICE_IGNORE_REASON`, which identifies mutants that a slice skipped because another slice's report holds their real result.
- `waves.ts`: supplies the `CiShard` and `ScopeFile` types and the `spanOf` helper that `incompleteFiles` uses to compute line coverage.
- `tests/unit/scripts/mutation/ci/merge.spec.ts`: the unit tests for this module.

## Notes
- **Sliced files:** every slice's report lists all of the file's mutants. The ones that other slices ran are marked ignored, so a mutant counts as "ran" only in the report that actually ran it.
- **Edge nodes:** a node crossing a slice edge runs in both neighbours, and the first report wins. `finished` must therefore be in a stable order.
- **Incomplete files:** if some mutant was skipped by every slice (`ran.size < seen.size`), the file is also marked incomplete. The ratchet then records nothing for it instead of a partial score.
- **Test ids:** Stryker numbers test ids per report, so they are re-keyed by file, name and line. In `overlayReport` the partial run comes first, so a test that both reports know keeps its newer entry.

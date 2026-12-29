---
source: scripts/mutation/ci/merge.ts
source_sha256: 697d302a59ae949864db81906278168e1ad816fab87a3e76a94156bfb88c7f36
context_sha256: 9b99ffd28f9204e0681db17d67f0e89dfa894664fb119c2eac6bcfcd66cfb46f
generated_at: 2026-12-29T05:48:32.787589+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/merge.ts

## Purpose
Folds the Stryker reports from every shard of a GitHub mutation sweep into one report: one HTML page, one `mutation.json` for the ratchet, and one run summary. It also overlays a local partial run onto a whole report, and trims the previous report down to the files a sweep will not replace.

## Key elements
- `StrykerReport`, `ShardReport`, `MergeResult`: types for the subset of Stryker's report schema this file reads and writes, a finished shard (its plan entry plus its report), and the merge output (`report` plus `incomplete` file list).
- `incompleteFiles(scope, finished)`: returns scope files whose line ranges are not fully covered by the finished shards' units. It judges by line ranges, not report contents, because Stryker omits files with no mutants from its report.
- `mergeReports(finished, scope)`: the main merge.
  - Per file, it takes each mutant's result from the first report that actually ran it. Mutants are keyed by mutator, replacement and location.
  - Test ids are re-keyed and mutant ids renumbered.
  - Incomplete files are left out of the result.
  - The first report's top level is kept, minus `config`.
- `overlayReport(whole, partial)`: files the partial run measured take the partial result. All other files keep the whole report's. Ids are renumbered. This is what `npm run mutation` does after a diff run.
- `carryOver(previous, mutable, covered)`: keeps only files still in scope that no finished shard fully covered. A sweep lays its shards over this result.
- Internal helpers:
  - `mergeTests` re-keys tests by file, name and start line, and returns a `remap` function for test-id lists.
  - `collectMutants` and `record` gather each file's `ran` and `seen` mutant sets.
  - `skippedBySlice` detects mutants marked `Ignored` with `SLICE_IGNORE_REASON`.
- The file also contains HTML-page code, which starts after the `carryOver` section. The shown content cuts off there.

## Relationships
- `slice-ignorer.ts`: provides `SLICE_IGNORE_REASON`, which marks the mutants a slice skipped so that another report's real result wins.
- `waves.ts`: provides the `CiShard` and `ScopeFile` types and `spanOf` (a unit's line span), which `incompleteFiles` uses.
- `tests/unit/scripts/mutation/ci/merge.spec.ts` is the unit test for this module.
- `cli.ts` and `run-tests.ts` sit in the same mutation tooling. The doc comments refer to `npm run mutation`, but the visible code does not show how they call this file.

## Notes
- Sliced files: each slice's report lists all of the file's mutants, and the ones other slices ran are marked ignored.
- Edge nodes: a node crossing a slice edge runs in both neighbouring slices. The first report wins, so `finished` must be in a stable order.
- A file where some mutant was skipped by every slice (`ran.size < seen.size`) is treated as incomplete. This should not happen when all slices finished.
- Incomplete files are omitted from the merged report, so the ratchet records nothing for them instead of a partial score.
- In `overlayReport`, the partial report is passed first to `mergeTests`, so a test known to both reports keeps its newer entry.
- Further background is in `docs/build/mutation-testing.md#the-github-runs`.

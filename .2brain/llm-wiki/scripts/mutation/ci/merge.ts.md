---
source: scripts/mutation/ci/merge.ts
source_sha256: 697d302a59ae949864db81906278168e1ad816fab87a3e76a94156bfb88c7f36
context_sha256: 909dee579b7864eca8958ed2d4a532ba8e661f1d4cca8204626aed7a1a7e7622
generated_at: 2026-12-19T04:27:14.509146+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/ci/merge.ts

## Purpose
Folds the Stryker reports from every shard of a GitHub mutation-testing sweep into one report. That one report feeds the HTML page, the ratchet's mutation report JSON and the run summary. It also overlays a local partial run onto a whole report, and trims the previous report down so a sweep can lay its shards over it.

## Key elements
- `StrykerReport`, `ShardReport`, `MergeResult` — exported types. `StrykerReport` is the subset of Stryker's `mutation-testing-report-schema` that this file reads and writes. `ShardReport` pairs a `CiShard` plan entry with its report. `MergeResult` holds the merged report and the list of incomplete files.
- `incompleteFiles(scope, finished)` — returns the scope files whose physical lines are not fully covered by the finished shards' unit spans. It judges by line ranges, not report contents, because Stryker omits files that have no mutants.
- `mergeReports(finished, scope)` — merges finished shards into one report and returns `{ report, incomplete }`.
  - Mutants are keyed by mutator, replacement and location.
  - A mutant takes the result of the first report that actually ran it. Mutants skipped with `SLICE_IGNORE_REASON` don't count as run.
  - Mutant ids are renumbered, and test ids are remapped.
  - Incomplete files are left out of the merged report.
  - The top-level fields come from the first report, minus `config`.
- `overlayReport(whole, partial)` — lays a partial run over a whole report. Files the partial run measured take its results, and all other files keep the whole report's. Ids are renumbered as in `mergeReports`.
- `carryOver(previous, mutable, covered)` — keeps only files that are still in scope and not fully covered by a finished shard. Files that were covered, or that left the scope, are dropped.
- Internal helpers:
  - `mergeTests` re-keys tests by file + name + start line into one canonical id space and returns a `remap` function.
  - `collectMutants` and `record` build per-file `ran` and `seen` mutant maps.
  - `mutantKey` and `skippedBySlice` are small predicates and key builders.
- The file's doc comment says it also produces Stryker's HTML page with the merged report embedded. The rest of that code is not visible here.

## Relationships
- `./slice-ignorer` — supplies `SLICE_IGNORE_REASON`, the status reason that marks a mutant as skipped by another slice's report.
- `./waves` — supplies the `CiShard` and `ScopeFile` types and `spanOf`, which gives the line span of each unit. `incompleteFiles` uses `spanOf` to check coverage.
- Tests live in `tests/unit/scripts/mutation/ci/merge.spec.ts`.
- `cli.ts` and `run-tests.ts` are graph neighbors. They are presumably the callers that drive the sweep merge and the local overlay, but this file doesn't show that.

## Notes
- The first report in `finished` wins an edge node, one that ran in two neighbouring slices. Callers should pass shards in a stable order.
- A file with no finished coverage is left out of the merged report instead of getting a partial score. This keeps partial scores out of the ratchet.
- In `mergeReports`, a file with any mutant that no report ran is also marked incomplete. The code comments say this shouldn't happen when every slice finished.
- In `overlayReport`, `partial` is passed first to `mergeTests`, so a test known to both reports keeps its newer entry.

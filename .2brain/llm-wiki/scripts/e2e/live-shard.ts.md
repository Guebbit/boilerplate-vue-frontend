---
source: scripts/e2e/live-shard.ts
source_sha256: 8adce9c1999773b81d6c2749ee74d9b7d4e480524838741e328a873112625608
context_sha256: d37996590a86e62a7c6e838bb627b9a99ce645b52ad690c4756403c8e5d329e4
generated_at: 2026-12-19T04:24:04.737843+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/live-shard.ts

## Purpose
Decides which spec files each CI matrix job runs in the nightly live E2E run. Live jobs can't share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices. It uses the same balancing as the demo shards (`shard-balancer.ts`), so the slices finish at about the same time.

## Key elements
- `liveShardSlices(files, durations, total)`: returns every slice (`string[][]`) from one set of inputs.
  - It sorts the files and weighs them with `weighSpecs`. Specs missing from `durations` are weighed at the mean.
  - If no spec has a known duration, every spec gets weight 1.
  - It partitions with `balanceShards` and sorts each slice.
  - Trailing slices are empty when `total` exceeds the spec count.
  - It throws `RangeError` if `total` is not a positive integer.
- `liveShardFiles(files, durations, index, total)`: returns the sorted spec paths for one 1-based slice, taken from `liveShardSlices`. It throws `RangeError` if `index` or `total` is not an integer, or if `index` is outside `1..total`.
- `SliceRequest`: type `{ kind: 'antibot' } | { kind: 'slice'; index; total }`.
- `parseSliceRequest(value)`: parses the `E2E_SLICE` env value.
  - It trims the value. Unset or blank returns `undefined`, meaning no slicing (the local all-slices run).
  - `antibot` returns the antibot request.
  - `<index>/<total>` returns a slice request.
  - Anything else, or an index outside `1..total`, throws `RangeError`.

## Relationships
- Imports `balanceShards` and `weighSpecs` from `shard-balancer.ts`, which do the weighting and partitioning.
- Its consumers are `print-live-shard.ts` and `run-shards.ts` (the sharded runner that reads `E2E_SLICE`). The file's own comments say CI matrix jobs pass `E2E_SLICE` to that runner.
- Unit tests are in `tests/unit/scripts/e2e/live-shard.spec.ts`. `tests/unit/scripts/mutation/ci/waves.spec.ts` is also linked in the graph.

## Notes
- The partition is deterministic for a given input, so all matrix jobs compute the same split and together cover the suite exactly once.
- Callers that need several slices should take them from a single `liveShardSlices` call. That way a `durations` file that grows between calls can't make the partitions disagree.
- `files` are expected to be repo-relative posix paths. `durations` is keyed by those same paths.

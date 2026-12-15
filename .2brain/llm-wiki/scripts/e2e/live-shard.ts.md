---
source: scripts/e2e/live-shard.ts
source_sha256: 8adce9c1999773b81d6c2749ee74d9b7d4e480524838741e328a873112625608
context_sha256: 35efb2ec6650607df0a31761f2935e7eb79aeb84d8d5f7107c71d2f541aa361b
generated_at: 2026-12-14T09:35:38.749917+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/live-shard.ts

## Purpose
Decides which spec files one CI matrix job runs in the nightly live E2E run. Live shards cannot share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices, using the same balancing as the demo shards so the slices finish at about the same time.

## Key elements
- `liveShardSlices(files, durations, total)`: partitions all specs into `total` slices. It sorts the files, weighs them with `weighSpecs`, balances with `balanceShards`, and returns each slice sorted. It is deterministic for a given input. Trailing slices are empty if `total` exceeds the spec count. It throws `RangeError` if `total` is not a positive integer.
- `liveShardFiles(files, durations, index, total)`: returns the sorted specs for one 1-based slice by indexing into `liveShardSlices`. It throws `RangeError` for a non-integer or out-of-range `index` or `total`.
- `SliceRequest`: type that is either `{ kind: 'antibot' }` or `{ kind: 'slice'; index; total }`.
- `parseSliceRequest(value)`: parses the `E2E_SLICE` env value. It returns `undefined` for unset or blank (the local all-slices run), `{kind: 'antibot'}` for `antibot`, and `{kind: 'slice', index, total}` for `<index>/<total>`. Any other value, or an index outside `1..total`, throws `RangeError`.

## Relationships
- Imports `balanceShards` and `weighSpecs` from `shard-balancer.ts`, which supply the balancing shared with the demo shards.
- `print-live-shard.ts` and `run-shards.ts` are graph neighbors, so they consume these helpers. `run-shards.ts` is the sharded runner that receives `E2E_SLICE` from the CI matrix.
- `tests/unit/scripts/e2e/live-shard.spec.ts` is the unit spec for this file.
- `tests/cross-cutting/module-map.spec.ts` is a cross-cutting spec that covers it.

## Notes
- Callers that need several slices should take them from one `liveShardSlices` call. A `durations` file that grows between two calls could otherwise make the partitions disagree.
- A spec missing from `durations` is weighed at the mean. If no spec has a known duration, every spec gets the same weight of 1.
- `parseSliceRequest` does not accept `0` or a zero total. The index is 1-based.

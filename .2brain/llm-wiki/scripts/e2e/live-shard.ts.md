---
source: scripts/e2e/live-shard.ts
source_sha256: 8adce9c1999773b81d6c2749ee74d9b7d4e480524838741e328a873112625608
context_sha256: 117524514ae9e0470e95c7b03f84b2f3b8993a115266642a64281fc08d9cfa7c
generated_at: 2026-12-14T07:47:58.634192+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/live-shard.ts

## Purpose
Decides which spec files each job of the nightly live E2E CI matrix runs. Live shards can't share a database, so each job has its own services and runs its slice sequentially. This file only computes the slices, using the same balancing as the demo shards (`shard-balancer.ts`) so the slices finish at about the same time.

## Key elements
- `liveShardSlices(files, durations, total)`: returns every slice (one sorted list of spec paths each) from a single set of inputs. It sorts the files, weighs them with `weighSpecs`, partitions them with `balanceShards`, and sorts each slice. If no spec has a known duration, every spec gets weight 1. Throws `RangeError` if `total` is not a positive integer. When `total` exceeds the spec count, the trailing slices are empty.
- `liveShardFiles(files, durations, index, total)`: returns the spec paths for the 1-based slice `index` of `total`, taken from `liveShardSlices`. Throws `RangeError` if `index` or `total` is not a positive integer, or if `index > total`.
- `SliceRequest`: type, either `{ kind: 'antibot' }` or `{ kind: 'slice'; index; total }`.
- `parseSliceRequest(value)`: parses the `E2E_SLICE` env value. It returns `undefined` for unset or blank (the local all-slices run), `{ kind: 'antibot' }` for `antibot`, and a slice request for `<index>/<total>`. It throws `RangeError` for any other value or an index outside `1..total`.

## Relationships
- Imports `balanceShards` and `weighSpecs` from `shard-balancer.ts`, which do the weighing and partitioning.
- Its neighbors `print-live-shard.ts` and `run-shards.ts` are the likely consumers of these exports. The file's docs describe the `E2E_SLICE` value as the one "a CI matrix job passes to the sharded runner", which points to the runner.
- `tests/unit/scripts/e2e/live-shard.spec.ts` is the unit spec for this module.

## Notes
- The result is deterministic for a given input because the files are sorted first. Every matrix job therefore computes the same partition, and the slices cover the suite exactly once between them.
- To get several slices, call `liveShardSlices` once. This keeps a `durations` file that grows between calls from making the partitions disagree.
- Specs missing from `durations` are weighed at the mean of the known durations.

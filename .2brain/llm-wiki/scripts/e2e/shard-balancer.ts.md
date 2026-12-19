---
source: scripts/e2e/shard-balancer.ts
source_sha256: 94af62d6d2ced190a82c970b03bf4424e42cf5861d31f18029863e8783cdf7ae
context_sha256: 4c36528be070c81dcb66609bdbd31e0e4c3e92fdf1c45b2583f4bf21fd75df70
generated_at: 2026-12-19T04:24:31.541001+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-balancer.ts

## Purpose
The pure, unit-testable half of `run-shards.ts`. It holds the measured-duration table and the LPT (longest-processing-time) bin-packing that assigns e2e spec files to shards. Process orchestration stays in `run-shards.ts`. This file has only the balancing logic, so tests can exercise it directly.

## Key elements
- `Spec` — a spec file (`file`, `key`), as `run-shards.ts` builds it from the glob.
- `WeightedSpec` — a spec with a resolved numeric `weight`.
- `Shard` — one shard's assignment: `files` and summed `load`.
- `SECONDS` — measured seconds per spec key (`uploads`, `profile`, `auth`, `a11y`, `resilience`, `locale`, `registration`, `password-reset`). It comes from the 2026-08-14 `npm run test:e2e` run, which took 12m54s in total.
- `weighSpecs(specs, durations)` — looks up each spec's weight by `key`. A key missing from `durations` gets the mean of the known durations. Returns the specs sorted heaviest first.
- `balanceShards(weighted, shardCount)` — LPT packing. Each spec, in the order given, goes to the shard with the lowest current load. Returns `shardCount` shards in order. If there are more shards than specs, the extra shards are empty and no error is raised.

## Relationships
- `run-shards.ts` builds the `Spec` list and calls these functions to get the shard assignments.
- `spec-durations.ts` is related in the dependency graph, and it has its own spec (`spec-durations.spec.ts`). Nothing in this file shows how the two interact.
- `live-shard.ts` is a graph neighbor. This file shows no direct interaction with it.
- `tests/unit/scripts/e2e/shard-balancer.spec.ts` unit-tests this module.
- `tests/unit/scripts/mutation/ci/waves.spec.ts` is also a graph neighbor. This file shows no direct interaction with it.

## Notes
- `balanceShards` does not sort. It assumes its input is already sorted heaviest first, for example by `weighSpecs`.
- `SECONDS` only needs to be roughly right, because LPT tolerates error. Refresh it from a run's summary table when the balance drifts.
- `weighSpecs` divides by the number of known durations. An empty `durations` map would make the mean `NaN`.
- `balanceShards` breaks ties toward the earliest shard, because it only replaces the current choice on a strictly smaller load.
- The header says this follows the shape of `scripts/mutation/baseline.ts`, which keeps the ratchet's pure logic separate.

---
source: scripts/e2e/shard-balancer.ts
source_sha256: 94af62d6d2ced190a82c970b03bf4424e42cf5861d31f18029863e8783cdf7ae
context_sha256: 00e90b18b5a8bffc6e12292954db5fa51baa5718425e34c4b3fcaf1bae6eae77
generated_at: 2026-12-14T07:49:30.274520+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-balancer.ts

## Purpose
The pure, unit-testable half of `run-shards.ts`: a table of measured per-spec durations and an LPT (longest-processing-time) bin-packing routine that assigns e2e spec files to shards. It is separated from the process orchestration so the balancing logic can be tested directly.

## Key elements
- `Spec` — a spec file (`file`, `key`) as built from the glob.
- `WeightedSpec` — a spec with its resolved `weight`.
- `Shard` — one shard's assignment: `files` and summed `load`.
- `SECONDS` — measured seconds per spec key (uploads, profile, auth, a11y, resilience, locale, registration, password-reset), taken from a 2026-08-14 `npm run test:e2e` run (12m54s total).
- `weighSpecs(specs, durations)` — resolves each spec's weight from `durations`, using the mean of the known durations for unknown keys. Returns the specs sorted heaviest first.
- `balanceShards(weighted, shardCount)` — LPT packing. Each spec, in the given order, goes to the shard with the lowest current load. Returns one `Shard` per shard, in order.

## Relationships
- `scripts/e2e/run-shards.ts` — the consumer. It builds the `Spec` list and calls `weighSpecs`/`balanceShards`. The header comment describes this file as the pure half of it.
- `tests/unit/scripts/e2e/shard-balancer.spec.ts` — unit tests for this module.
- `scripts/e2e/spec-durations.ts` and `scripts/e2e/live-shard.ts` are graph neighbors. Nothing in this file imports them or refers to them, so no interaction is visible here.
- `tests/unit/scripts/e2e/spec-durations.spec.ts` is likewise a neighbor with no visible interaction.

## Notes
- `balanceShards` does not sort. It expects input already sorted heaviest first, which `weighSpecs` provides.
- Durations only need to be roughly right, and they are refreshed by hand from a run's summary table when the balance drifts.
- Because a missing key is scheduled at the mean, a new spec is neither treated as free nor as a shard hog.
- A `shardCount` larger than the number of specs leaves the extra shards empty rather than throwing.
- Ties go to the earliest shard, since the scan only replaces `lightest` on a strictly smaller load.
- `weighSpecs` divides by `known.length`, so an empty `durations` object gives a `NaN` mean. This only matters for keys that are also missing from it.
- `toSorted` is used, so the input array is not mutated.

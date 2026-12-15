---
source: scripts/e2e/shard-balancer.ts
source_sha256: 94af62d6d2ced190a82c970b03bf4424e42cf5861d31f18029863e8783cdf7ae
context_sha256: 00e90b18b5a8bffc6e12292954db5fa51baa5718425e34c4b3fcaf1bae6eae77
generated_at: 2026-12-14T09:37:11.196551+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-balancer.ts

## Purpose
The pure, unit-testable half of `run-shards.ts`: a table of measured per-spec durations and an LPT (longest-processing-time) bin-packing routine that assigns e2e spec files to shards. It is split out so the balancing logic can be tested directly, separate from the process orchestration in `run-shards.ts`.

## Key elements
- `Spec` — input spec as built from the glob: `{ file, key }`.
- `WeightedSpec` — `{ file, weight }`; expected sorted heaviest first before packing.
- `Shard` — one shard's assignment: `{ files, load }` (file list and summed weight).
- `SECONDS` — measured seconds per spec key (`uploads`, `profile`, `auth`, `a11y`, `resilience`, `locale`, `registration`, `password-reset`), taken from the 2026-08-14 `npm run test:e2e` run (12m54s total).
- `weighSpecs(specs, durations)` — resolves each spec's weight from `durations`, using the mean of the known durations for any key not present, and returns the specs sorted descending by weight.
- `balanceShards(weighted, shardCount)` — creates `shardCount` empty shards, then places each spec (in the given order) onto the shard with the currently lowest load. Returns one `Shard` per index, in order.

## Relationships
- `scripts/e2e/run-shards.ts` — the consumer: builds `Spec`s from the glob and uses these functions and `SECONDS` to decide shard assignments.
- `tests/unit/scripts/e2e/shard-balancer.spec.ts` — unit tests for `weighSpecs` and `balanceShards`.
- `scripts/e2e/spec-durations.ts`, `scripts/e2e/live-shard.ts`, and `tests/unit/scripts/e2e/spec-durations.spec.ts` are graph neighbors, but this file's content shows no direct interaction with them.

## Notes
- `SECONDS` only needs to be roughly right; refresh it from a run's summary table when balance drifts.
- Missing keys get the mean duration, so a new spec is neither treated as free nor as a shard hog.
- `balanceShards` does not sort; the caller must pass specs heaviest first (as `weighSpecs` does) for LPT to work well.
- A `shardCount` larger than the number of specs leaves extra shards empty instead of throwing.
- Ties go to the earliest shard (the lightest-shard scan uses strict `<`).
- `weighSpecs` computes the mean as a sum divided by the number of entries, so an empty `durations` object yields `NaN` for the fallback weight.

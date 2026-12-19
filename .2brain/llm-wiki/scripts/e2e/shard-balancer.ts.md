---
source: scripts/e2e/shard-balancer.ts
source_sha256: 94af62d6d2ced190a82c970b03bf4424e42cf5861d31f18029863e8783cdf7ae
context_sha256: 4c36528be070c81dcb66609bdbd31e0e4c3e92fdf1c45b2583f4bf21fd75df70
generated_at: 2026-12-19T06:02:43.265797+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/shard-balancer.ts

## Purpose
The pure, unit-testable half of `run-shards.ts`. It holds the measured per-spec duration table and the LPT (longest-processing-time) bin-packing that assigns e2e spec files to shards. The balancing logic is separated from the process orchestration in `run-shards.ts` so it can be tested directly, the same shape `scripts/mutation/baseline.ts` uses for its pure ratchet logic.

## Key elements
- `Spec` — `{ file, key }`: a spec file as `run-shards.ts` builds it from the glob.
- `WeightedSpec` — `{ file, weight }`: a spec with its resolved weight.
- `Shard` — `{ files, load }`: one shard's assigned files and their summed weight.
- `SECONDS` — `Record<string, number>` of measured seconds per spec key (`uploads`, `profile`, `auth`, `a11y`, `resilience`, `locale`, `registration`, `password-reset`). The values come from the 2026-08-14 `npm run test:e2e` run (12m54s total).
- `weighSpecs(specs, durations)` — looks up each spec's weight by `key` and returns the specs sorted heaviest first. A key missing from `durations` gets the mean of the known durations.
- `balanceShards(weighted, shardCount)` — LPT packing. Each spec, in the order given, joins the shard with the lowest current load. It returns one `Shard` per shard, in order.

## Relationships
- `scripts/e2e/run-shards.ts` is the consumer. It builds the `Spec` list, and the doc comments say it sorts specs and packs them with these functions.
- `tests/unit/scripts/e2e/shard-balancer.spec.ts` unit-tests this module.
- `scripts/e2e/live-shard.ts`, `scripts/e2e/spec-durations.ts`, `tests/unit/scripts/e2e/spec-durations.spec.ts` and `tests/unit/scripts/mutation/ci/waves.spec.ts` are graph neighbors. Nothing in this file imports them or references them directly.

## Notes
- `SECONDS` only needs to be roughly right, because LPT tolerates error. Refresh it from a run's summary table when the balance drifts.
- `balanceShards` assumes its input is already sorted heaviest first. It does not sort, so pass it the output of `weighSpecs`.
- A `shardCount` larger than the number of specs leaves the extra shards empty and does not throw.
- Ties go to the earliest shard, because the comparison is a strict `<`.
- `weighSpecs` divides by `known.length`. An empty `durations` object gives a `NaN` mean for any missing key.

---
source: tests/unit/scripts/e2e/shard-balancer.spec.ts
source_sha256: 95178536e2960f95f979d847a1350605506eeccfb90e0d8ff6cc5c1f43141986
context_sha256: d12bccb992bde4a97f05d10b29d742cdd44913df2c086bb46fa00632d1b52712
generated_at: 2026-12-14T12:35:08.461257+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-balancer.spec.ts

## Purpose
Vitest unit tests for the LPT (longest-processing-time-first) balancer in `scripts/e2e/shard-balancer.ts`, which is used to split Cypress specs across shards. The tests use small hand-built duration tables instead of the real `SECONDS` data, so the properties being tested stay readable whatever the measured numbers are.

## Key elements
- **`spec(file, key = file)`**: local helper that builds a `Spec` (`{ file, key }`).
- **`weighSpecs` tests**:
  - A known spec gets its measured duration as its weight.
  - An unknown spec gets the mean of the known durations (`{a: 40, b: 20}` gives 30).
  - Results are sorted heaviest first.
- **`balanceShards` tests**:
  - A single spec heavier than all the others combined sits alone on its shard (50 vs. 10 + 10 gives `[heavy]` at load 50 and `[light-1, light-2]` at load 20).
  - Four equal specs on 2 shards give loads `[20, 20]`.
  - With more shards than specs, the extra shards are returned empty (`{ files: [], load: 0 }`) and nothing throws.
  - A shard count of 0 with no specs returns `[]`.
- **`SECONDS` sanity checks**: the real table has more than 5 entries, and every duration is positive.

## Relationships
- Imports `SECONDS`, `weighSpecs`, `balanceShards` and the `Spec` type from `scripts/e2e/shard-balancer.ts`, which is the only module under test.

## Notes
- The shapes visible in the tests are `Spec = { file, key }`, a weighted entry `{ file, weight }`, and a shard `{ files, load }`.
- `weighSpecs` looks specs up by `key`, not `file`. The output keeps only `file` and `weight`.
- The `SECONDS` tests guard against an empty or degenerate real table. Without them, the other tests could pass vacuously.

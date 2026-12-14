---
source: tests/unit/scripts/e2e/shard-balancer.spec.ts
source_sha256: 95178536e2960f95f979d847a1350605506eeccfb90e0d8ff6cc5c1f43141986
context_sha256: d12bccb992bde4a97f05d10b29d742cdd44913df2c086bb46fa00632d1b52712
generated_at: 2026-12-14T09:19:02.988389+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/shard-balancer.spec.ts

## Purpose
Vitest unit tests for the LPT (longest-processing-time-first) shard balancer used by `scripts/e2e/run-shards.ts`. The tests run against small hand-built duration tables instead of the real timings, so the properties being checked stay readable regardless of the measured numbers.

## Key elements
- `spec(file, key = file)` — local helper that builds a `Spec` (`{ file, key }`).
- `describe('weighSpecs')` — checks that:
  - a known spec gets its measured duration as its weight;
  - an unknown spec gets the mean of the known durations (e.g. 40 and 20 give 30);
  - results are sorted heaviest first.
- `describe('balanceShards')` — checks that:
  - a spec heavier than all the others combined is placed alone, while the two lighter specs share the other shard (`50` vs `10+10`);
  - four equal specs split evenly across 2 shards (loads `[20, 20]`);
  - extra shards stay empty (`{ files: [], load: 0 }`) when there are more shards than specs;
  - a shard count of 0 with no specs returns `[]`.
- `describe('SECONDS — the real timing table')` — sanity guards on the real exported `SECONDS` table: it has more than 5 entries and every value is positive. Without these guards, an empty or degenerate table would let the other tests pass vacuously.

## Relationships
Imports `SECONDS`, `weighSpecs`, `balanceShards` and the `Spec` type from `scripts/e2e/shard-balancer.ts`, which is the only module under test. `SECONDS` is the only real data used; every other test passes in its own tables.

## Notes
- `weighSpecs` takes `Spec[]` and a duration table keyed by `Spec.key`. It returns `{ file, weight }[]`.
- `balanceShards` takes weighted specs and a shard count. It returns `{ files, load }[]`, one entry per shard.

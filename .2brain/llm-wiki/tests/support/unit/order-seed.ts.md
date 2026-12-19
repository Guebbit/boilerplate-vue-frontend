---
source: tests/support/unit/order-seed.ts
source_sha256: 269b1db81c93ef245c12c3031ceba3a73fc57544736cb67fa5983cc943140df1
context_sha256: 8812be3db54c75c1ad47084b199d33a9fa32f3533e9158447ca7ed98851b146d
generated_at: 2026-12-19T04:36:51.848381+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/order-seed.ts

## Purpose
Provides the shuffle seed for the unit test suite, derived from the commit SHA. One commit always gets one test order, so anyone on that commit can replay a red run with `npx vitest run --sequence.seed=<seed>`. A new commit gives a new order, so a test that depends on its neighbour fails on the commit that introduces the dependency. The backend derives its seed the same way in its own `order-seed.ts`.

## Key elements
- `seedOf(sha)` converts a hex commit SHA to a seed. It parses the first 7 hex characters (28 bits) as an integer. The result is non-negative and fits in a 32-bit signed seed.
- `commitSeed()` returns the seed of the commit under test. It uses `process.env.GITHUB_SHA` if set (the PR's merge commit in CI). Otherwise it runs `git rev-parse HEAD` and trims the output.
- `setup()` is the Vitest global setup hook. It prints `order seed: <seed>` with `console.info` before any test can fail. The `no-console` lint rule is disabled on that line on purpose.

## Relationships
- `tests/unit/scripts/order-seed.spec.ts` is the spec for this module's exports.
- `vitest.config.ts` is the Vitest config. The `setup` export is shaped as a Vitest global setup.

## Notes
- Locally, `commitSeed()` needs `git` on the PATH and a git repository. `execFileSync` throws otherwise, unless `GITHUB_SHA` is set.
- Uncommitted changes don't alter the seed, because it comes from the commit SHA alone.

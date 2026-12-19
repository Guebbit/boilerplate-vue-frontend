---
source: tests/unit/scripts/order-seed.spec.ts
source_sha256: 71a2986827d82e7b668dd079c4dd50ae64e7ce29e4235d2deae90b725fdba72e
context_sha256: 0ba173028fab85e33a302b257acaf1cf221bb8ddfebedfdd602dcc3d71ec909a
generated_at: 2026-12-19T04:47:43.775082+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/order-seed.spec.ts

## Purpose
Unit tests for the `seedOf` and `commitSeed` helpers in `tests/support/unit/order-seed.ts`. That module's header describes it as "one commit, one shuffle order": a commit SHA is turned into a deterministic seed for shuffling test order. These tests check that the seed is stable, derived from the SHA, and taken from the right source.

## Key elements
- **`describe('seedOf')`**
  - Checks that the same SHA gives the same seed and different SHAs give different seeds. The example SHAs are `3f64e54f0aaaaaaa` and `d63e558a2aaaaaaa`.
  - Checks that the seed is the first 28 bits of the SHA, as a non-negative integer. `'0000001ffff'` gives `1`, and `'fffffff0000'` gives `268_435_455` (2^28 − 1).
- **`describe('commitSeed')`**
  - With `GITHUB_SHA` stubbed to `abcdef0123456789`, `commitSeed()` equals `seedOf` of that value.
  - With `GITHUB_SHA` unset, `commitSeed()` equals `seedOf` of the output of `git rev-parse HEAD`. The test runs that command with `execFileSync`.

## Relationships
- Imports `commitSeed` and `seedOf` from `tests/support/unit/order-seed.ts`, the only module under test.
- Calls the real `git` binary to get the expected HEAD value, so it depends on the working directory being a git checkout.

## Notes
- Both `commitSeed` tests use `vi.stubEnv('GITHUB_SHA', ...)`. The file has no `unstubAllEnvs` call or `afterEach` hook. Whether the stub is reset between tests depends on the Vitest config (for example `unstubEnvs`), which isn't visible here.
- The HEAD test fails if the tests run outside a git repository, or where `git` isn't installed.

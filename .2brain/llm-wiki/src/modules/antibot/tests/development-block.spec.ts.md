---
source: src/modules/antibot/tests/development-block.spec.ts
source_sha256: 327ff2cd99d515302e013b7c9f548af5ee3298925b718cbde9eb1905d27cf0ea
context_sha256: 78605714f2091d8d7d1fd514346ca7a1aadbe5ee3415d8600c27f4c9a23ae997
generated_at: 2026-12-24T23:37:49.514579+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/development-block.spec.ts

## Purpose
Vitest spec for the human-check (antibot) block shown in the development panel. It checks that the block's provider line reports what the public config API actually answered, not a guess. Before the API answers, it must say so.

## Key elements
- `providerLine`: the first line found in `antibotModule.devBlocks` (flattened across blocks' `lines`) that has a `detail` property. It is the only line carrying a live fact.
- `afterEach(resetConfig)`: clears the loaded config between tests.
- Test "says the answer is unknown until the API has answered": with no config loaded, `providerLine.detail()` returns `'unknown: the API did not answer'`.
- Test "says the provider and the email policy the API reported": mocks `GET */config` with `configAnswer()`, awaits `loadConfig()`, then expects `detail()` to return `'none; identity budgets always on; email policy: off'`.

## Relationships
- `src/modules/antibot/module.ts`: the default export `antibotModule` supplies `devBlocks`, which is what is under test.
- `tests/support/unit/msw-server.ts`: provides the MSW `server` that the test uses to override the `/config` handler.
- `tests/support/unit/config-answer.ts`: `configAnswer()` builds the default JSON body for the mocked `/config` response.

## Notes
- `providerLine` is resolved at import time and `detail()` is called lazily, so each test sees whatever config state is current. That is why `resetConfig` runs after every test.
- The expected string in the second test depends on the defaults returned by `configAnswer()`.

---
source: src/modules/antibot/tests/development-block.spec.ts
generated_at: 2026-12-14T10:37:45.560775+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/development-block.spec.ts

## Purpose
Vitest spec for the human-check (antibot) block of the development panel. It verifies that the block's provider line reports what the public config API actually answered, rather than a guess, and falls back to an explicit "unknown" message before the API has responded.

## Key elements
- `providerLine`: the one line found by flattening `antibotModule.devBlocks[].lines` and picking the first line that has a `detail` property. It is the only line in the block carrying a live fact.
- `afterEach(resetConfig)`: resets the loaded config between tests so state doesn't leak.
- Test "says the answer is unknown until the API has answered": with no config loaded, `providerLine.detail()` returns `'unknown: the API did not answer'`.
- Test "says the provider and the email policy the API reported": registers an MSW handler for `GET */config` returning `configAnswer()`, awaits `loadConfig()`, then expects `'none; identity budgets always on; email policy: off'`.

## Relationships
- `src/modules/antibot/module.ts`: the default export `antibotModule` supplies `devBlocks`, which are the code under test.
- `tests/support/unit/msw-server.ts`: provides the shared MSW `server`, which the test uses to stub the `/config` endpoint with a per-test handler.
- `tests/support/unit/config-answer.ts`: provides `configAnswer()`, a factory for the JSON body of the stubbed config response.

## Notes
- `providerLine` is looked up once at module load, and `detail` is called as a function in each test, so it is evaluated lazily against the current config state.
- The expected string in the second test depends on the defaults produced by `configAnswer()`; the spec doesn't override any fields.
- The config is populated and cleared via `loadConfig` and `resetConfig` from `@/infrastructure/config.ts`.
- No per-test handler cleanup is done in this file (only `resetConfig`), so any MSW handler reset is presumably handled by the shared MSW setup.

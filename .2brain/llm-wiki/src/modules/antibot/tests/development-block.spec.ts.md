---
source: src/modules/antibot/tests/development-block.spec.ts
generated_at: 2026-12-19T06:18:27.180355+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/development-block.spec.ts

## Purpose
Vitest spec for the human-check (antibot) block shown in the development panel. It checks that the block's provider line reports what the public config API actually answered, not a guess.

## Key elements
- `providerLine`: the first line, across all of `antibotModule.devBlocks`, that has a `detail` property. It is the only line in the block that carries a live fact.
- `afterEach(resetConfig)`: clears the loaded config after every test, so the tests stay independent.
- Test "unknown until the API has answered": with no config loaded, `providerLine.detail()` returns `'unknown: the API did not answer'`.
- Test "provider and email policy the API reported": registers an MSW handler for `GET */config` that returns `configAnswer()`, then awaits `loadConfig()`. After that, `detail()` returns `'none; identity budgets always on; email policy: off'`.

## Relationships
- `src/modules/antibot/module.ts`: the default export `antibotModule` is the module under test, specifically its `devBlocks`.
- `tests/support/unit/msw-server.ts`: supplies the shared `server`, which the test uses to mock the `/config` endpoint.
- `tests/support/unit/config-answer.ts`: supplies `configAnswer()`, the fake config payload returned by the mocked endpoint.

## Notes
- `providerLine` is resolved once, when the module loads. Each test then calls its `detail()` function, so the text reflects the config state at call time.
- The expected strings depend on the default values returned by `configAnswer()`: provider `none` and email policy `off`.
- Config loading and clearing use `loadConfig` and `resetConfig` from `@/infrastructure/config.ts`.

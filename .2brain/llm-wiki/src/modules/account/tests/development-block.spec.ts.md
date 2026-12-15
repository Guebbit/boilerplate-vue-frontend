---
source: src/modules/account/tests/development-block.spec.ts
source_sha256: 24c0e51d631f5ddac4ac86211bed98dd57bf8dd7e24dc9e4593d5e3ab12e7454
context_sha256: 24b4f9d499f10101c043d4fcefe1e7a60ccf88dfab24c9d85ea81e5998a043c9
generated_at: 2026-12-14T10:18:57.654242+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/development-block.spec.ts

## Purpose
Vitest spec for the account module's block in the development panel. It checks that the block's session line reports what the public config API actually answered, and not a guess.

## Key elements
- `sessionLine` – the first line across `accountModule.devBlocks` that has a `detail` property. It is the only line in the account's blocks that carries a live fact.
- `afterEach(resetConfig)` – clears the loaded config after each test so tests don't leak state.
- Test "says the answer is unknown until the API has answered" – with no config loaded, `sessionLine.detail()` returns `'unknown: the API did not answer'`.
- Test "says the session mode the API reported" – mocks `GET */config` to return a `configAnswer` with `session.mode: 'cookie'` and the lifetimes `short: 86_400`, `medium: 604_800` and `long: 2_592_000` seconds. After `loadConfig()`, `detail()` returns `'cookie'`.

## Relationships
- `src/modules/account/module.ts` – the default export `accountModule` supplies `devBlocks`, which is where the session line under test comes from.
- `tests/support/unit/msw-server.ts` – supplies the shared MSW `server`, which the second test uses to override the `/config` handler.
- `tests/support/unit/config-answer.ts` – supplies `configAnswer(...)`, which builds the mocked `/config` response body from overrides.

## Notes
- `sessionLine` is resolved once at module load. If it were not found, `sessionLine?.detail?.()` would be `undefined` and the assertions would fail.
- The first test relies on the config being unloaded. It depends on `resetConfig` having run after the previous test, or on a clean initial state.

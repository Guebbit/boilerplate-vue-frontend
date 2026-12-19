---
source: src/modules/antibot/tests/config.spec.ts
generated_at: 2026-12-19T06:18:18.932819+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/config.spec.ts

## Purpose
Vitest unit tests for `fetchAntibotConfig` from `src/modules/antibot/config.ts`. Its module doc says `human-check.spec.ts` mocks `fetchAntibotConfig` away to test `HumanCheck.vue`'s own branching. That makes this file the only place that proves the function actually reads the public config.

## Key elements
- `vi.mock('@/infrastructure/config.ts', ...)`: replaces that module with a stub whose `loadConfig` is `vi.fn()`.
- Test "answers the antibot member of the public config": `loadConfig` resolves to a stub with `antibot: 'antibot-config'`. The test expects `fetchAntibotConfig()` to resolve to `'antibot-config'`.
- Test "rejects when the public config could not be read": `loadConfig` resolves to `undefined`. The test expects `fetchAntibotConfig()` to reject with an error containing `'public config'`.

## Relationships
- `src/modules/antibot/config.ts`: the unit under test, which provides `fetchAntibotConfig`.
- `tests/support/stub.ts`: provides `asStub`, used with `<never>` to build a partial config object that passes as the `loadConfig` result without a full config shape.

## Notes
- Each test returns the `expect(...).resolves/rejects` promise instead of using `await`, so Vitest waits for the assertion.
- The tests use no real config loading. The `undefined` case stands in for an unreadable config.
- The mocked `loadConfig` comes from the `@/infrastructure/config.ts` import specifier. This is a module alias, not a graph neighbor, and the tests drive `fetchAntibotConfig` entirely through it.

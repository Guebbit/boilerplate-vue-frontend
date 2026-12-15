---
source: src/modules/antibot/tests/config.spec.ts
generated_at: 2026-12-14T10:37:35.718368+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/config.spec.ts

## Purpose
Vitest unit tests for `fetchAntibotConfig` from `src/modules/antibot/config.ts`. Per the file's module doc, `human-check.spec.ts` mocks `fetchAntibotConfig` away to test `HumanCheck.vue`'s own branching, so this spec is the only place that verifies the function actually reads from the public config.

## Key elements
- `vi.mock('@/infrastructure/config.ts', ...)`: replaces `loadConfig` (from `src/infrastructure/config.ts`) with a `vi.fn()`, so no real config is loaded.
- Test "answers the antibot member of the public config": `loadConfig` resolves to a stub `{ antibot: 'antibot-config' }`, and `fetchAntibotConfig()` must resolve to `'antibot-config'`.
- Test "rejects when the public config could not be read": `loadConfig` resolves to `undefined`, and `fetchAntibotConfig()` must reject with an error whose message contains `'public config'`.

## Relationships
- `src/modules/antibot/config.ts`: the module under test, which supplies `fetchAntibotConfig`.
- `tests/support/stub.ts`: supplies `asStub`, used to build the partial config object. It is cast as `asStub<never>` so it can be passed to `mockResolvedValue` without a full config type.

## Notes
- Both tests return the `expect(...).resolves/rejects` promise instead of using `await`, so vitest waits on it.
- `asStub` is imported by a relative path (`tests/support/stub.ts`, reached via `../../../../`), while the mocked config uses the `@/` alias.

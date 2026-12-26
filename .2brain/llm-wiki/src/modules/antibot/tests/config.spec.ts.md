---
source: src/modules/antibot/tests/config.spec.ts
source_sha256: 25796103c96b28e58e689f81eac1ffa9ffb8a862011ad88452a17ede592a827d
context_sha256: bc2cb8e4ad0b26a2b61484b8210a6ec9a0c98f675513f8f1d56ca8ff4e0facc7
generated_at: 2026-12-24T23:37:41.304885+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/antibot/tests/config.spec.ts

## Purpose
Vitest spec for `fetchAntibotConfig` from `src/modules/antibot/config.ts`. Its module doc says `human-check.spec.ts` mocks that function away to test `HumanCheck.vue`'s branching. This file is therefore the only place that checks it reads the antibot member of the public config.

## Key elements
- `vi.mock('@/infrastructure/config.ts', ...)`: replaces `loadConfig` with a `vi.fn()`, so no real config is loaded.
- Test "answers the antibot member of the public config": `loadConfig` resolves to a stub `{ antibot: 'antibot-config' }`, and `fetchAntibotConfig()` must resolve to `'antibot-config'`.
- Test "rejects when the public config could not be read": `loadConfig` resolves to `undefined`, and `fetchAntibotConfig()` must reject with an error that contains `'public config'`.

## Relationships
- `src/modules/antibot/config.ts`: the unit under test, which provides `fetchAntibotConfig`.
- `tests/support/stub.ts`: provides `asStub`, which the first test uses to cast the partial config object to `never` so it can be passed to `mockResolvedValue`.
- The spec also mocks `loadConfig` from the `@/infrastructure/config.ts` module alias. It relies on `fetchAntibotConfig` calling that function.

## Notes
- The tests `return` the `expect(...).resolves/rejects` promises instead of using `await`.
- The "could not be read" case is simulated by `loadConfig` resolving to `undefined`, not by it rejecting.

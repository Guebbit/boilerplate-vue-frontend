---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
source_sha256: 2ce4456e1c4014c32396b56269303ca8d3940f3b021aa617c9b7e2aa2d892b82
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:26:21.502694+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test checking that when a language the build bundles has a locale file that fails to load, `fetchLanguageApi` treats it as a fault. It still resolves, because callers have no `.catch`, and it reports the failure through the logger. This differs from a language the build ships no file for.

## Key elements
- `vi.mock` of the locale-overrides module (`@/infrastructure/locale-overrides.ts`): stubs `withLocaleOverrides` so it resolves with the locale's own messages unchanged.
- `vi.mock` of the Italian locale file (`@/locales/it.json`): throws `Error('chunk failed')` on import, simulating a corrupt or missing chunk.
- `afterEach`: calls `vi.restoreAllMocks()`.
- Test `'warns, and resolves with an empty base'`:
  - Spies on `logger.warn` and silences it.
  - Dynamically imports the `@/app/guards/locale-choice.ts` module and calls `fetchLanguageApi('it')`.
  - Expects the result to equal `['it', {}]`.
  - Expects `logger.warn` to be called with a string containing `'it'` and an `Error`.

## Relationships
No graph neighbors are listed, so no dependency-graph interactions are recorded for this file. Via path aliases, it imports the logger module (`@/infrastructure/utils/logger.ts`) to spy on it and loads the module under test (`@/app/guards/locale-choice.ts`) dynamically.

## Notes
- The module under test is imported dynamically inside the test, after the mocks are registered. The throwing Italian locale mock therefore applies when that module loads its locale.
- The test returns its promise chain instead of using `async`/`await`.

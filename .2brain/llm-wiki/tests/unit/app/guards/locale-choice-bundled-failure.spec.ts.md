---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
generated_at: 2026-12-19T04:37:42.079144+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test that checks how `fetchLanguageApi` behaves when a language the build *bundles* has a locale file that fails to load. Such a failure is treated as a fault, unlike a language the build ships no file for. The function must still resolve, because callers have no `.catch`. It must also report the failure through the logger.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts')`**: replaces `withLocaleOverrides` with a stub that resolves to the locale's own messages unchanged.
- **`vi.mock('@/locales/it.json')`**: the factory throws `Error('chunk failed')`, which simulates a corrupt or missing chunk for Italian.
- **`afterEach`**: calls `vi.restoreAllMocks()`.
- **Test `warns, and resolves with an empty base`**:
  - Spies on `logger.warn` and silences it.
  - Dynamically imports the `locale-choice.ts` guard module (`@/app/guards/locale-choice.ts`) and calls `fetchLanguageApi('it')`.
  - Expects the result to equal `['it', {}]`.
  - Expects `logger.warn` to have been called with a string containing `'it'` and an `Error`.

## Relationships
- The dependency graph lists no neighbors, so this file has no tracked links to other files.
- At runtime it imports `fetchLanguageApi` and `logger` through path aliases, and replaces the locale-overrides module and the Italian locale file with mocks.

## Notes
- The guard module is imported dynamically inside the test, after the mocks are set up, so the throwing Italian locale mock applies when the module loads.
- The test returns its promise chain rather than using `async/await`.

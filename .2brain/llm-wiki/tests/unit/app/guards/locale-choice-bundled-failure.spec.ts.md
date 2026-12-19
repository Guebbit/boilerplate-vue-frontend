---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
generated_at: 2026-12-19T06:33:20.712882+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test that checks how `fetchLanguageApi` behaves when a language the build bundles fails to load. Such a failure is treated as a fault, unlike a language the build ships no file for. The function must still resolve, because its callers have no `.catch`. It must also report the failure through the logger.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts')`**: replaces `withLocaleOverrides` with a stub that resolves to the locale's own messages unchanged.
- **`vi.mock('@/locales/it.json')`**: its factory throws `Error('chunk failed')`. This simulates a corrupt or missing chunk for the bundled Italian file.
- **`afterEach`**: calls `vi.restoreAllMocks()`.
- **Test `warns, and resolves with an empty base`**:
  - Spies on `logger.warn` with a no-op implementation.
  - Dynamically imports the `locale-choice` guard module (aliased as `@/app/guards/locale-choice.ts`) and calls `fetchLanguageApi('it')`.
  - Expects the result to equal `['it', {}]`.
  - Expects `logger.warn` to have been called with a string containing `'it'` and an `Error`.

## Relationships
- No graph neighbors are listed. The file interacts only through module imports and mocks, all via `@/` aliases:
  - It tests `fetchLanguageApi` from the `locale-choice` guard module.
  - It spies on the shared `logger` utility.
  - It mocks the locale-overrides module and the bundled Italian locale file.

## Notes
- The module under test is imported dynamically inside the test, after the mocks are declared. The throwing Italian locale mock is therefore in place when the module loads.
- The failure path logs a warning instead of rejecting. The empty `{}` base is the fallback.

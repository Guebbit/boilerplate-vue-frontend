---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
generated_at: 2026-12-14T08:56:24.153458+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test that checks how `fetchLanguageApi` behaves when a language file the build bundles fails to load. That case counts as a fault, unlike a language the build ships no file for. The function must still resolve, because callers have no `.catch`, and it must report the failure through the logger.

## Key elements
- `vi.mock` of the locale-overrides module: stubs `withLocaleOverrides` so it resolves with the locale's own messages unchanged.
- `vi.mock` of the Italian locale JSON file: throws `Error('chunk failed')` on import, simulating a corrupt or missing chunk.
- `afterEach`: calls `vi.restoreAllMocks()`.
- Test `warns, and resolves with an empty base`:
  - Spies on `logger.warn` with a no-op implementation.
  - Dynamically imports `fetchLanguageApi` from the locale-choice guard module and calls it with `'it'`.
  - Expects the result to equal `['it', {}]`.
  - Expects `logger.warn` to have been called with a string containing `'it'` and an `Error`.

## Relationships
No graph neighbors. By its imports, it exercises `fetchLanguageApi` from the locale-choice guard module (imported via the `@/app/guards/locale-choice.ts` alias), spies on the shared `logger` utility, and mocks the locale-overrides module and the Italian locale JSON file.

## Notes
- The module under test is imported dynamically inside the test, after the mocks are set up. This ordering is what lets the throwing Italian-locale mock apply.
- The throwing mock is file-wide, so this scenario sits in its own spec file. Other cases that need the Italian locale file to load would need a separate file.

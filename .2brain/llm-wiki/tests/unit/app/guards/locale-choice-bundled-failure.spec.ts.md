---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
generated_at: 2026-12-15T05:28:32.126755+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test that verifies how `fetchLanguageApi` behaves when a language file that the build bundles fails to load. Such a failure is treated as a fault, unlike a language the build ships no file for. The function must still resolve, because callers have no `.catch`, and it must report the problem through the logger.

## Key elements
- **`vi.mock('@/infrastructure/locale-overrides.ts')`**: replaces `withLocaleOverrides` with a stub that resolves to the locale's own messages unchanged.
- **`vi.mock('@/locales/it.json')`**: the factory throws `Error('chunk failed')`. This simulates a corrupt or missing chunk for the Italian locale.
- **`afterEach`**: calls `vi.restoreAllMocks()`.
- **Test `'warns, and resolves with an empty base'`**:
  - Spies on `logger.warn` with a no-op implementation.
  - Dynamically imports the `locale-choice` guard module (`@/app/guards/locale-choice.ts`) and calls `fetchLanguageApi('it')`.
  - Asserts the result equals `['it', {}]`.
  - Asserts `logger.warn` was called with a string containing `'it'` and an `Error` instance.

## Relationships
The file has no graph neighbors. It references other modules only through import specifiers and mocks, and nothing beyond that is recorded in the dependency graph.

## Notes
- The module under test is imported inside the test, after the `vi.mock` calls, so the failing Italian locale file mock is in place when it loads.
- The test returns its promise chain rather than using `async`/`await`.

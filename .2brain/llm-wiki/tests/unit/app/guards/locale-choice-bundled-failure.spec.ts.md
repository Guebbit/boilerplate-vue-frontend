---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
source_sha256: 2ce4456e1c4014c32396b56269303ca8d3940f3b021aa617c9b7e2aa2d892b82
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:50:01.299244+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test that checks how `fetchLanguageApi` behaves when a language file the build bundles fails to load. Such a failure is treated as a fault, unlike a language the build ships no file for. The function must still resolve, because callers have no `.catch`, and it must report the problem through the logger.

## Key elements
- `vi.mock` of the locale-overrides module: replaces `withLocaleOverrides` with a stub that resolves to the locale's own messages unchanged.
- `vi.mock` of the Italian locale JSON: its factory throws `Error('chunk failed')`, which simulates a corrupt or missing chunk on import.
- `afterEach`: calls `vi.restoreAllMocks()`.
- Test `warns, and resolves with an empty base`:
  - Spies on `logger.warn` and silences it.
  - Dynamically imports the `locale-choice` guard module and calls `fetchLanguageApi('it')`.
  - Expects the result to equal `['it', {}]`.
  - Expects `logger.warn` to be called with a string containing `'it'` and an `Error`.

## Relationships
This file is a standalone test with no dependency-graph neighbors. It imports `fetchLanguageApi` from the `locale-choice` guard module and `logger` from the logger utility. It mocks the locale-overrides module and the Italian locale JSON, all through `@/` path aliases.

## Notes
- The `locale-choice` module is imported dynamically inside the test, after the mocks are registered, so the failing Italian locale mock is in place when the module loads.
- The result shape `['it', {}]` is a tuple of locale code and an empty messages object.

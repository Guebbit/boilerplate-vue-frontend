---
source: tests/unit/app/guards/locale-choice-bundled-failure.spec.ts
generated_at: 2026-12-14T12:10:08.829170+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/guards/locale-choice-bundled-failure.spec.ts

## Purpose
A Vitest unit test covering one failure mode of `fetchLanguageApi` (from `src/app/guards/locale-choice.ts`). If a language the build bundles has a locale file that fails to load, that counts as a fault, unlike a language the build ships no file for. The function must still resolve, because callers have no `.catch`. It must also report the fault through the logger.

## Key elements
- `vi.mock` of the locale-overrides module (`src/infrastructure/locale-overrides.ts`): stubs `withLocaleOverrides` so it resolves with the locale's own messages unchanged.
- `vi.mock` of the bundled Italian locale file: the factory throws `Error('chunk failed')`. This simulates a corrupt or missing chunk when that file is imported.
- `afterEach`: calls `vi.restoreAllMocks()`.
- Test `'warns, and resolves with an empty base'`:
  - Spies on `logger.warn` and silences it.
  - Dynamically imports the locale-choice module and calls `fetchLanguageApi('it')`.
  - Asserts the result equals `['it', {}]`.
  - Asserts `logger.warn` was called with a string containing `'it'` and an `Error` instance.

## Relationships
- Tests `fetchLanguageApi` in `src/app/guards/locale-choice.ts`.
- Spies on the `logger` utility and mocks the locale-overrides module and the Italian locale file, all referenced through the `@/` alias.
- The dependency graph lists no neighbors.

## Notes
- The module under test is imported dynamically inside the test, after the mocks are declared. This lets the failing Italian locale mock apply when the module loads its locale.
- The test expects the failure to be logged with `warn` and not thrown. The empty `{}` base is what callers receive in place of the failed file.

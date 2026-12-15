---
source: tests/unit/infrastructure/theme-preference.spec.ts
source_sha256: 2c131a8c3b369d5115e1b389ade91cb03f846d1f941dd13e83cd63e7b83dbea0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:23:22.554534+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/theme-preference.spec.ts

## Purpose
Vitest unit tests for the cookie round-trip in `src/infrastructure/theme-preference.ts`. The module uses the same `@guebbit/js-toolkit` cookie mechanism as `analytics-consent.ts`. The tests check that a stored theme can be read back and that invalid or missing cookies count as "no preference".

## Key elements
- **`beforeEach` cleanup**: calls `deleteCookie('themePreference')` from the toolkit. jsdom keeps `document.cookie` for the whole file, not per test. The cleanup uses the same toolkit function as production code instead of a raw `document.cookie` assignment.
- **`cookieJar()`**: helper that parses `document.cookie` into a plain `{ name: value }` object.
- **`describe('readThemePreference')`**:
  - Returns `undefined` when no cookie exists.
  - Returns the last written theme (`'dark'`) after a write.
  - Returns `undefined` when the cookie holds an unrecognised value. The test sets `'system'` through `setCookie('themePreference', 'system', { path: '/' })`.
- **`describe('writeThemePreference')`**:
  - Persists `'light'` to the `themePreference` cookie.
  - Persists `'dark'` over an earlier `'light'` value.

## Relationships
- The graph lists no neighbors for this file.
- It imports `readThemePreference` and `writeThemePreference` from the module under test, and `setCookie` and `deleteCookie` from `@guebbit/js-toolkit` for test setup and teardown.

## Notes
- `'system'` is Vuetify's third theme state. It means the cookie is absent and is never written into it. A cookie holding `'system'`, for example from a stale build or a hand edit, is therefore treated like no cookie.
- The cookie name is `themePreference`.

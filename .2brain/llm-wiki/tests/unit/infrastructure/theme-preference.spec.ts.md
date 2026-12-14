---
source: tests/unit/infrastructure/theme-preference.spec.ts
source_sha256: 2c131a8c3b369d5115e1b389ade91cb03f846d1f941dd13e83cd63e7b83dbea0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:08:01.088085+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/theme-preference.spec.ts

## Purpose
Vitest unit tests for the cookie round-trip in `src/infrastructure/theme-preference.ts`. They check that a theme choice written as a cookie can be read back, and that unrecognised cookie values are ignored. The module uses the same `@guebbit/js-toolkit` cookie mechanism as the analytics-consent module.

## Key elements
- `beforeEach`: calls `deleteCookie('themePreference')` before each test. jsdom keeps `document.cookie` across the whole file, so without this, tests would leak state into each other. It uses the toolkit function the module itself uses, not a raw `document.cookie` assignment.
- `cookieJar()`: local helper that parses `document.cookie` into a plain `{ name: value }` map, so tests can inspect the raw stored value.
- `describe('readThemePreference')`:
  - Returns `undefined` when no cookie exists.
  - Returns the last theme written (`'dark'`).
  - Treats an unrecognised value as no preference. The test writes `'system'` directly via `setCookie('themePreference', 'system', { path: '/' })` and expects `undefined`.
- `describe('writeThemePreference')`:
  - Persists `'light'` as the `themePreference` cookie.
  - Persists `'dark'`, overwriting an earlier `'light'`.

## Relationships
- This file has no graph neighbors.
- It imports `readThemePreference` and `writeThemePreference` from the module under test, and `setCookie` and `deleteCookie` from the external package `@guebbit/js-toolkit`. The toolkit functions are used to seed and reset cookie state.

## Notes
- `'system'` is Vuetify's third theme state. It is represented by the absence of the cookie and is never stored in it. A cookie holding `'system'`, such as one from a stale build or a hand edit, is read the same as no cookie.
- The cookie name is `themePreference`, and the seeded cookie in the test uses `path: '/'`.

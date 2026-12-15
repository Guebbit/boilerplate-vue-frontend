---
source: src/infrastructure/theme-preference.ts
generated_at: 2026-12-15T05:19:54.833762+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/theme-preference.ts

## Purpose
Persists the visitor's explicit light/dark theme choice in a first-party cookie, using `getCookie`/`setCookie` from `@guebbit/js-toolkit` instead of `localStorage`. It lets the boot theme be chosen before first paint and lets a theme toggle save a new choice.

## Key elements
- `ThemePreference` (type): `'light' | 'dark'`. Vuetify's `'system'` state is never stored. It is represented by having no cookie.
- `readThemePreference()`: reads the cookie and returns `'light'` or `'dark'`. It returns `undefined` if the cookie is missing or holds any other value.
- `writeThemePreference(theme)`: writes the cookie with `days: 365`, `path: '/'`, `sameSite: 'Lax'`, and `secure` set only when `location.protocol === 'https:'`.
- `COOKIE_NAME` (private): taken from `BROWSER_STORAGE_NAME.themePreference`.
- `COOKIE_DAYS` (private): `365`.

## Relationships
- No dependency-graph neighbors are listed for this file.
- Its imports are `getCookie` and `setCookie` from `@guebbit/js-toolkit`, and `BROWSER_STORAGE_NAME` from `@/infrastructure/browser-storage.ts`, which supplies the cookie name.

## Notes
- Values other than `'light'` or `'dark'`, for example from a build with a different vocabulary, are treated as no preference.
- There is no clear function. Returning to "system" is not handled in this file.
- `writeThemePreference` reads `location`, so it only works in a browser context.

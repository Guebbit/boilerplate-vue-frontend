---
source: src/infrastructure/theme-preference.ts
source_sha256: 7f5ebd680d53f5abbcd9efa12e3a61ab5f0536e34e14914edecef914a92450d6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:31:26.985881+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/theme-preference.ts

## Purpose
Persists the visitor's explicit light/dark theme override in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same approach the module docs say is used for guest consent, instead of `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the toggle writes it back.

## Key elements
- `ThemePreference` (type): `'light' | 'dark'`. Vuetify's `'system'` state is never stored. It is represented by the absence of the cookie.
- `readThemePreference()`: Reads the cookie and returns `'light'` or `'dark'`. It returns `undefined` if the cookie is missing or holds any other value.
- `writeThemePreference(theme)`: Writes the cookie with a 365-day lifetime, `path: '/'` and `sameSite: 'Lax'`. `secure` is set only when `location.protocol === 'https:'`.
- `COOKIE_NAME` (private): Taken from `BROWSER_STORAGE_NAME.themePreference`.
- `COOKIE_DAYS` (private): 365.

## Relationships
- The dependency graph lists no neighbors for this file.
- Its only imports are `BROWSER_STORAGE_NAME` (for the cookie name) and `getCookie`/`setCookie` from `@guebbit/js-toolkit`.
- Per the module docs, the Vuetify setup reads it once at boot and the navigation toggle writes it. These are documentation claims, not graph relationships.

## Notes
- There is no clear function. Returning to "system" would mean removing the cookie elsewhere. This file doesn't do that.
- Unrecognized stored values, such as ones left by a build with a different vocabulary, are treated as no preference.
- `writeThemePreference` reads `location` directly, so it only works in a browser context.

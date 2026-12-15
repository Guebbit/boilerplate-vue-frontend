---
source: src/infrastructure/theme-preference.ts
source_sha256: 7f5ebd680d53f5abbcd9efa12e3a61ab5f0536e34e14914edecef914a92450d6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:01:02.586770+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/theme-preference.ts

## Purpose
Persists the visitor's explicit light/dark theme override in a first-party cookie, using `getCookie`/`setCookie` from `@guebbit/js-toolkit`. It uses a cookie rather than `localStorage` or a new dependency. The boot theme is chosen from it before first paint, and the navigation toggle writes it back.

## Key elements
- `ThemePreference` (type): `'light' | 'dark'`. `'system'` is never stored. It is represented by the absence of the cookie.
- `readThemePreference()`: reads the cookie and returns `'light'` or `'dark'`. It returns `undefined` if no cookie exists or the value is anything else, such as one left by a build with a different vocabulary.
- `writeThemePreference(theme)`: writes the cookie with a 365-day lifetime, `path: '/'` and `sameSite: 'Lax'`. `secure` is set only when `location.protocol === 'https:'`.
- `COOKIE_NAME` (private): taken from `BROWSER_STORAGE_NAME.themePreference`.
- `COOKIE_DAYS` (private): `365`.

## Relationships
This file has no neighbors in the dependency graph. Its only external dependencies are `getCookie`/`setCookie` from `@guebbit/js-toolkit` and `BROWSER_STORAGE_NAME` (supplies the cookie name), imported from a browser-storage module.

## Notes
- Because "system" is the absence of a cookie, there is no function to clear the preference here. Only `'light'` and `'dark'` can be written.
- `writeThemePreference` reads `location` directly, so it assumes a browser environment.
- The cookie is not a credential. `Secure` is applied only as a default precaution over HTTPS.

---
source: src/infrastructure/theme-preference.ts
generated_at: 2026-12-14T08:13:01.643168+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/theme-preference.ts

## Purpose
Persists the visitor's explicit light/dark theme override in a first-party cookie. It uses `getCookie`/`setCookie` from `@guebbit/js-toolkit`, the same approach the module doc says `analytics-consent.ts` uses for consent. It avoids `localStorage` and adds no new dependency. The module doc says `src/ui/vuetify/index.ts` reads it once to choose the boot theme before first paint, and the `AppNavigation.vue` toggle writes it back.

## Key elements
- `ThemePreference`: type `'light' | 'dark'`. The `'system'` state is never stored. It is represented by the absence of the cookie.
- `readThemePreference()`: returns the stored `'light'` or `'dark'`. Returns `undefined` if no cookie exists or the value is anything else, such as one left by a build with a different vocabulary.
- `writeThemePreference(theme)`: writes the cookie with a 365-day lifetime, `path: '/'`, `sameSite: 'Lax'`, and `secure` set only when `location.protocol === 'https:'`.
- `COOKIE_NAME` (private): taken from `BROWSER_STORAGE_NAME.themePreference`.
- `COOKIE_DAYS` (private): 365.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports `getCookie` and `setCookie` from the external package `@guebbit/js-toolkit`.
- It imports `BROWSER_STORAGE_NAME` from a browser-storage module (`@/infrastructure/browser-storage.ts`) for the cookie name.
- Its comments name other files that use it or that it mirrors. These are documentation references only, not graph relationships.

## Notes
- There is no clear/remove function. Going back to "system" is not implemented in this file.
- `writeThemePreference` reads `location` directly, so it only works in a browser context.
- The cookie is not a credential. `Secure` is applied only over HTTPS.

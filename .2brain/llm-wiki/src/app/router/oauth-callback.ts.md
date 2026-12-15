---
source: src/app/router/oauth-callback.ts
source_sha256: b554fc4ee88632c167535be7b7703aeb9c2f3e0cf9e7fb1d20ae4cc6b99e864f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:52:39.712936+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/oauth-callback.ts

## Purpose
Builds the localised router location for the backend's locale-less `/oauth/callback` redirect. Because `NODE_FRONTEND_URL` names only an origin, the visitor's language comes back as a `?locale=` query parameter (saved by the backend at the start of the OAuth round trip). This file turns that into a proper `OAuthCallback` route location with a locale param.

## Key elements
- `oauthCallbackLocation(query: LocationQuery): RouteLocationRaw` — the only export. Splits `locale` out of the incoming query and returns `{ name: 'OAuthCallback', params: { locale }, query: rest }`.
  - The locale is used only if it is a string and included in `supportedLanguages`. Otherwise `getDefaultLocale()` is used.
  - `locale` is removed from the query. All other keys (e.g. `error`, `mfaRequired`, `continue`) pass through unchanged.

## Relationships
- Imports `getDefaultLocale` and `supportedLanguages` from `@/i18n` to validate the carried locale and supply the fallback.
- Uses the `LocationQuery` and `RouteLocationRaw` types from `vue-router`.
- It has no graph neighbors. How it is called, for example as a redirect in the router config, is not visible in this file.

## Notes
- A `locale` value that is unsupported, or not a plain string (such as an array from a repeated query key), silently falls back to the default locale. It is not an error.
- The route name `'OAuthCallback'` is hard-coded and must match the route definition elsewhere.

---
source: src/app/router/oauth-callback.ts
source_sha256: b554fc4ee88632c167535be7b7703aeb9c2f3e0cf9e7fb1d20ae4cc6b99e864f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:04:43.473597+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/router/oauth-callback.ts

## Purpose
Builds the localised router location for the backend's locale-less `/oauth/callback` redirect. Because `NODE_FRONTEND_URL` names only an origin, the backend returns the visitor's language as a `?locale=` query parameter. This file turns that into a locale-prefixed `OAuthCallback` route.

## Key elements
- `oauthCallbackLocation(query: LocationQuery): RouteLocationRaw` is the only export. It splits `locale` off the incoming query and returns `{ name: 'OAuthCallback', params: { locale }, query: rest }`.
  - The `locale` param is the carried value only if it is a string and is included in `supportedLanguages`. Otherwise it is `getDefaultLocale()`.
  - `locale` is removed from the query. All other keys (such as `error`, `mfaRequired`, `continue`) pass through untouched.

## Relationships
- Imports `getDefaultLocale` and `supportedLanguages` from `@/i18n` to validate the carried locale and supply the fallback.
- Imports the `LocationQuery` and `RouteLocationRaw` types from `vue-router`.
- It targets the route named `OAuthCallback`. The file does not show who calls it. Presumably this is the router's redirect for the locale-less path.

## Notes
- An unsupported, missing, or non-string locale (for example an array from a repeated `?locale=`) silently falls back to the default locale.
- The callback view never sees `locale` in its query. It receives it as a route param.

---
source: tests/unit/app/oauth-callback.spec.ts
generated_at: 2026-12-19T06:34:03.822265+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/oauth-callback.spec.ts

## Purpose
Unit tests for `oauthCallbackLocation`, which builds the router location for the OAuth callback page. The backend's redirect carries no locale in the path, so the function is expected to open the callback in the language the visitor started the login in, but only if this build supports it. Otherwise it uses the default locale.

## Key elements
- `other`: a bundled locale from `supportedLanguages` that differs from `getDefaultLocale()`. The tests use it to tell the carried locale apart from the default.
- `describe('oauthCallbackLocation')` cases:
  - **Carried locale**: `{ locale: other }` produces a location named `OAuthCallback` with `params.locale` set to `other`.
  - **No locale**: `{}` falls back to `getDefaultLocale()`.
  - **Invalid locales** (`it.each`): an unsupported tag (`'xx'`), a repeated param (`['it', 'en']`) and markup (`'<script>'`) are all ignored. The default locale is used instead.
  - **Query handling**: every other key (e.g. `error`, `continue`) is passed through to `query`. `locale` is removed from the query, so `{ locale: other }` alone gives `query: {}`.

## Relationships
- The file has no graph neighbors, so no dependency-graph interactions are recorded.
- Its imports are `oauthCallbackLocation` (the unit under test, from `@/app/router/oauth-callback.ts`) and `getDefaultLocale` and `supportedLanguages` (from `@/i18n`, used to compute the expected locales).

## Notes
- `other` is found with a non-null assertion (`!`). The suite assumes at least two bundled locales, and `other` would be `undefined` if only the default existed.
- Most assertions use `toMatchObject`, so extra properties on the returned location are tolerated. The empty-query check uses `toHaveProperty('query', {})`.

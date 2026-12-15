---
source: tests/unit/app/oauth-callback.spec.ts
generated_at: 2026-12-14T12:12:20.150968+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/oauth-callback.spec.ts

## Purpose
Unit tests for `oauthCallbackLocation`, which builds the router location for the OAuth callback page. The backend's redirect carries no locale in its path, so the function returns the visitor to the language they started login in, when this build supports it, and to the default locale otherwise.

## Key elements
- `other`: a bundled locale from `supportedLanguages` that differs from `getDefaultLocale()`, so tests can distinguish the carried locale from the fallback.
- `opens the callback in the carried locale`: with `{ locale: other }`, the result has `name: 'OAuthCallback'` and `params.locale` equal to `other`.
- `falls back to the default locale when none was carried`: `{}` gives `params.locale` equal to `getDefaultLocale()`.
- `ignores %s` (`it.each`): these locale values fall back to the default:
  - an unsupported tag (`'xx'`)
  - a repeated param (`['it', 'en']`)
  - markup (`'<script>'`)
- `passes every other key through…`:
  - Other query keys (`error`, `continue`) are preserved in `query`.
  - `locale` is removed from `query`, so `{ locale: other }` alone gives `query: {}`.

## Relationships
- The file has no graph neighbors.
- It imports `oauthCallbackLocation` from `@/app/router/oauth-callback.ts` (the unit under test) and `getDefaultLocale` and `supportedLanguages` from `@/i18n`. These are plain imports, not tracked graph edges.

## Notes
- The test file doesn't pin the fallback to a fixed tag like `'en'`. It uses `getDefaultLocale()`, so it follows the build's configuration.
- `other` is found with a non-null assertion (`!`). If a build bundled only the default locale, `other` would be `undefined` and the carried-locale test would fail.
- Most assertions use `toMatchObject`, so extra properties on the returned location are allowed. The empty-query check uses `toHaveProperty('query', {})`.

---
source: tests/unit/app/oauth-callback.spec.ts
source_sha256: 5456842282daaaf00683310fc535b0ccb27d927096d371f9052b8a1d7c11df6f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:58:05.650813+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/oauth-callback.spec.ts

## Purpose
Vitest unit tests for `oauthCallbackLocation`, which builds the router location for the OAuth callback page. The backend redirects without a locale, so this function recovers the visitor's locale from the carried query and falls back to the default locale when the build doesn't support it.

## Key elements
- `other`: a bundled locale from `supportedLanguages` that differs from `getDefaultLocale()`, so tests can distinguish the carried locale from the default.
- `describe('oauthCallbackLocation')` cases:
  - A supported carried locale produces a location with `name: 'OAuthCallback'` and `params.locale` set to that locale.
  - No `locale` in the input gives `params.locale` equal to the default locale.
  - Unusable `locale` values (via `it.each`) fall back to the default: an unsupported tag (`'xx'`), a repeated param (`['it', 'en']`), and markup (`'<script>'`).
  - All keys other than `locale` pass through into `query` (for example `error`, `continue`), and `locale` is dropped from the query. With only `locale` supplied, `query` is `{}`.

## Relationships
This file has no graph neighbors. It imports `oauthCallbackLocation` (the unit under test) and `getDefaultLocale` / `supportedLanguages` (used to compute expected locales) from other modules, but none of these are linked to it in the dependency graph.

## Notes
- The `other` lookup uses a non-null assertion (`!`), so it assumes the build bundles at least two locales. With only one, `other` would be `undefined`.
- Assertions use `toMatchObject`, so extra properties on the returned location are not checked. The exception is the `query` check, which uses `toHaveProperty('query', {})`.

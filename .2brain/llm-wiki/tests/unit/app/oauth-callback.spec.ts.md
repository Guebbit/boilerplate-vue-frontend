---
source: tests/unit/app/oauth-callback.spec.ts
source_sha256: 5456842282daaaf00683310fc535b0ccb27d927096d371f9052b8a1d7c11df6f
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:50:50.182664+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/oauth-callback.spec.ts

## Purpose
Vitest unit tests for `oauthCallbackLocation`, which builds the router location for the OAuth callback page. The backend's redirect carries no locale in the path, so this function sends the visitor to the callback in the language they started login in, if this build bundles it, and in the default locale otherwise.

## Key elements
- `other`: a bundled locale that differs from `getDefaultLocale()`, taken from `supportedLanguages`. It lets assertions distinguish the carried locale from the default.
- `opens the callback in the carried locale`: a supported `locale` input yields a location with `name: 'OAuthCallback'` and `params.locale` set to that locale.
- `falls back to the default locale when none was carried`: empty input yields the default locale.
- `ignores %s` (`it.each`): these inputs fall back to the default locale:
  - an unsupported tag (`'xx'`)
  - a repeated param (`['it', 'en']`)
  - markup (`'<script>'`)
- `passes every other key through and drops locale from the query`: keys such as `error` and `continue` are kept in `query`. `locale` is removed, so a locale-only input gives `query: {}`.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports `oauthCallbackLocation` (the unit under test) from `@/app/router/oauth-callback.ts`, and `getDefaultLocale` and `supportedLanguages` from `@/i18n` to compute expected values.

## Notes
- `other` is found with a non-null assertion (`!`). The tests assume the build bundles at least one non-default locale, and `find` would otherwise return `undefined`.
- Most assertions use `toMatchObject`, so extra properties on the returned location are tolerated. The one exception is the empty-query check, which uses `toHaveProperty('query', {})`.

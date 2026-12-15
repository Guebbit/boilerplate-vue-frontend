---
source: src/i18n/router-link.ts
source_sha256: adf2f3a27d079ef30a34c6469099a9865230913f67a4ae6b9ccf6f54999c9554
context_sha256: a8bb1b68b394edbeff9cfbac118b8d71f006f07f280b3e5072806ec4c091410e
generated_at: 2026-12-14T09:55:06.594070+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/router-link.ts

## Purpose
Rewrites any vue-router location so it carries the current locale. String and `path`-based locations get a locale path prefix, while named locations get `params.locale` injected. The two forms need different handling because vue-router ignores `params` when `path` is present.

## Key elements
- `routerLinkI18n(to)` (exported): takes a `RouteLocationRaw` and returns the same location with the current locale (from `getCurrentLocale()`) applied.
  - String: returns the locale-prefixed path.
  - Object with a string `path`: returns a copy with `path` prefixed.
  - Named form: returns a copy with `params` set to `{ locale, ...to.params }`, so an explicit `params.locale` on the input wins.
- `prefixLocalePath(path, locale)` (internal): normalizes the path to start with `/`. It prepends `/${locale}` unless the first segment is already in `supportedLanguages`.

## Relationships
- Imports `getCurrentLocale` and `supportedLanguages` from `src/i18n/index.ts`, which supplies the current locale and the list of valid locale codes.
- `index.ts` does not re-export this module (see Notes).

## Notes
- This file is deliberately imported by its own path rather than re-exported from `index.ts`. A barrel re-export would make the two files depend on each other. The bundler then cannot place them in one chunk and warns about execution order.
- Without the prefix, a bare `/products` would match `/:locale` with locale="products".
- A path whose first segment is already a supported locale is left unchanged, so the function is safe to apply to already-localized paths.
- Only the first path segment is checked. Query and hash handling for string inputs is not addressed: the string is treated purely as a path.

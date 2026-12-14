---
source: src/i18n/router-link.ts
source_sha256: adf2f3a27d079ef30a34c6469099a9865230913f67a4ae6b9ccf6f54999c9554
context_sha256: a8bb1b68b394edbeff9cfbac118b8d71f006f07f280b3e5072806ec4c091410e
generated_at: 2026-12-14T08:07:05.659611+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/router-link.ts

## Purpose
Rewrites any vue-router location so it carries the current locale. String and `path`-based locations get the locale prefixed onto the path. Named locations get `params.locale` injected. The two forms need different handling because vue-router ignores `params` whenever `path` is present.

## Key elements
- `routerLinkI18n(to)` (exported): takes a `RouteLocationRaw` and returns the same location with the current locale applied.
  - **String:** returns a locale-prefixed path string.
  - **Object with a string `path`:** returns a copy with `path` prefixed.
  - **Named location:** returns a copy with `params: { locale, ...to.params }`, so an explicit `params.locale` on the input overrides the current locale.
- `prefixLocalePath(path, locale)` (private): adds a leading `/` if missing. If the first segment is already in `supportedLanguages`, it returns the path unchanged. Otherwise it returns `/${locale}${path}`.

## Relationships
- Imports `getCurrentLocale` and `supportedLanguages` from `src/i18n/index.ts`. The first supplies the locale to apply, and the second is used to detect an existing locale prefix.
- `index.ts` does not re-export this module, and that is deliberate (see Notes).

## Notes
- The import is done directly from `./index.ts` and `router-link.ts` is not re-exported by `index.ts`. A barrel re-export would make the two files depend on each other. The bundler then cannot place them in one chunk and warns about execution order.
- Without the path prefix, a bare `/products` would match the `/:locale` route with `locale="products"`.
- Prefix detection only checks the first path segment against `supportedLanguages`, so a path already starting with a supported locale is not re-prefixed. This applies even if it differs from the current locale.
- Only the path is rewritten. Other fields such as `query` and `hash` are passed through untouched.

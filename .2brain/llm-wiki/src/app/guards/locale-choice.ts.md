---
source: src/app/guards/locale-choice.ts
source_sha256: af7decee1b3c56e35f0c1710de10fec0582b5ceee4a4d361d98c2d75b8c18e08
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:05:55.288700+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/locale-choice.ts

## Purpose
Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus any remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). It runs no cleanup on a locale switch, so a screen whose server text must follow the language has to re-read that text itself.

## Key elements
- **`fetchLanguageApi(locale)`** (exported): builds a locale's dictionary and resolves to `[locale, dictionary]`.
  - It returns an empty dictionary straight away if the locale isn't in `supportedLanguages`.
  - Otherwise it dynamically imports `@/locales/${locale}.json` and merges the result with remote overrides through `withLocaleOverrides`, per key.
  - It never rejects. A failed import gives an empty base. A warning is logged only if the locale is in `bundledLocales`, since a language with no bundled file is a normal case. An unreachable API likewise degrades to fallback copy.
- **`localeChoice(to)`** (exported): the guard itself, registered on `beforeResolve`. It returns a promise of `true` (proceed) or a redirect location.
  1. A missing locale param redirects to the default locale.
  2. A supported tag in another casing redirects to the canonical spelling.
  3. Otherwise it records the locale in `latestRequestedLocale`.
  4. If the locale is already in `loadedLanguages`, it activates it when it isn't current, then returns `true`.
  5. If the locale is supported but not loaded, it runs `fetchLanguageApi`, then `updateLocale`, then activates it, then returns `true`.
  6. Anything else redirects to the default locale.
- **`canonicalTag` / `supportedSpellingOf`** (internal): `canonicalTag` uses `Intl.getCanonicalLocales` and falls back to the tag as written if it is malformed. `supportedSpellingOf` finds the supported language whose canonical form matches the URL segment, ignoring case.
- **`latestRequestedLocale` / `activateIfLatest`** (internal): a module-level race guard. A chain calls `changeLanguage` only if its locale is still the most recently requested one.
- **`redirectTo(to, locale)`** (internal): builds a redirect to the same route name, params, query and hash with the given locale.

## Relationships
- Uses `logger` from `src/infrastructure/utils/logger.ts` for the single `logger.warn` call when a bundled dictionary fails to load.
- Uses the i18n module (`@/i18n`) for the supported, bundled and loaded locale lists, the default and current locale, `updateLocale`, and `changeLanguage`.
- Uses `withLocaleOverrides` from `@/infrastructure/locale-overrides.ts` to fetch and merge overrides.
- Uses `readLocaleParameter` from `@/app/router/navigation.ts` to read the locale param.
- Uses vue-router route types.

## Notes
- The guard returns values (Vue Router 4 style) rather than calling `next`.
- `latestRequestedLocale` is set before any async work. When two navigations overlap, the slower chain skips activation instead of overwriting the newer locale. A superseded chain still resolves `true`.
- Every first-time activation goes through `fetchLanguageApi`, so edited translations apply however the locale was first reached.
- The bundled dictionaries are local files, so a build with no network still renders every language it shipped.
- A Stryker mutation-testing disable comment sits on the dynamic import line. Mutating that template string would break the module transform for the whole suite.

---
source: src/app/guards/locale-choice.ts
source_sha256: 99252d90991800f2b0caf409efe3bbe79b69f23ac78a317dfa0c23cae0a3508c
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T08:03:30.470654+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/locale-choice.ts

## Purpose
Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus any remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). Caches that hold server text depend on the active locale (`dependsOn` in the store), so a switch here needs no separate cleanup.

## Key elements
- **`localeChoice(to)`** (exported): the guard, registered on `beforeResolve`. It returns a promise of `true` (proceed) or a route location (redirect). Flow:
  1. If the locale param is missing, redirect to the default locale.
  2. If the param is a supported tag in another casing, redirect to the canonical spelling.
  3. Record the locale as the latest requested.
  4. If the locale is already loaded, activate it when it isn't current, and proceed.
  5. If it is supported but not loaded, call `fetchLanguageApi`, then `updateLocale`, then `activateIfLatest`, and proceed.
  6. Otherwise redirect to the default locale.
- **`fetchLanguageApi(locale)`** (exported): builds a `[locale, dictionary]` tuple.
  - It returns an empty dictionary immediately for a locale not in `supportedLanguages`.
  - Otherwise it dynamically imports `@/locales/${locale}.json`, then merges remote overrides via `withLocaleOverrides`.
  - It always resolves and never rejects.
  - A failed import degrades to `{}`. It is logged as a warning only if the locale is in `bundledLocales`.
- **`canonicalTag(tag)`**: canonicalises a BCP 47 tag with `Intl.getCanonicalLocales`. It returns the tag as written if that call throws on a malformed tag.
- **`supportedSpellingOf(tag)`**: case-insensitive lookup of a URL segment in `supportedLanguages`, returning the list's spelling or `undefined`.
- **`latestRequestedLocale`** and **`activateIfLatest(locale)`**: a race guard. A chain only calls `changeLanguage` if its locale is still the most recently requested one, so a slow earlier navigation can't override a newer one.
- **`redirectTo(to, locale)`**: builds a redirect to the same route name, params and query with `locale` swapped in.

## Relationships
- **`src/infrastructure/utils/logger.ts`**: the file imports `logger` from it and uses it to emit a warning when a bundled dictionary fails to import.

## Notes
- The guard uses the Vue Router 4 return-value style instead of calling `next`.
- A locale the build bundles no file for is not an error. It gets an empty base, and its overrides become the whole dictionary.
- `latestRequestedLocale` is module-level state shared across all guard calls.
- A locale that is both missing from `supportedLanguages` and in a different casing falls through to the default-locale redirect. A supported tag in another casing is redirected to its canonical form instead.
- The `// Stryker disable` comment on the dynamic import exists because mutating the template string would break Vite's transform of the whole module.

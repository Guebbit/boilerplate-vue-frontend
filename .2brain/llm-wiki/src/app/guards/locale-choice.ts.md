---
source: src/app/guards/locale-choice.ts
source_sha256: 99252d90991800f2b0caf409efe3bbe79b69f23ac78a317dfa0c23cae0a3508c
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-14T09:51:27.283268+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/locale-choice.ts

## Purpose
Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). Caches that hold server text are keyed on the active locale (`dependsOn` in the store), so switching here needs no cleanup step.

## Key elements
- **`localeChoice(to)`** (exported): the guard, registered on `beforeResolve`. It returns a promise of `true` (proceed) or a route location (redirect), in Vue Router 4 style.
  - Missing param: redirects to the default locale.
  - Supported tag in another casing: redirects to the canonical spelling.
  - Already in `loadedLanguages`: activates it if it isn't current, then proceeds.
  - Supported but not loaded: calls `fetchLanguageApi`, then `updateLocale`, then activates it.
  - Anything else: redirects to the default locale.
- **`fetchLanguageApi(locale)`** (exported): builds a dictionary and resolves to `[locale, dictionary]`.
  - It dynamically imports `@/locales/${locale}.json` and merges overrides on top with `withLocaleOverrides`.
  - It **always resolves and never rejects**. An unsupported locale, a failed import, or an unreachable API each degrade to an empty dictionary and fallback copy.
  - If a locale listed in `bundledLocales` fails to import, it logs a warning. A locale with no bundled file is not treated as an error, and its overrides become the whole dictionary.
- **`canonicalTag` / `supportedSpellingOf`** (internal): `canonicalTag` normalises a tag with `Intl.getCanonicalLocales` and returns the tag unchanged if that throws. `supportedSpellingOf` finds the supported language matching a URL segment case-insensitively, via canonical form, and returns the spelling the supported list holds.
- **`latestRequestedLocale` / `activateIfLatest`** (internal): module-level state. It is set before any async work starts. `activateIfLatest` only calls `changeLanguage` if the locale is still the most recently requested one.
- **`redirectTo(to, locale)`** (internal): builds a redirect with the same route name and query and the `locale` param replaced.

## Relationships
- **`src/infrastructure/utils/logger.ts`**: the `logger` it exports is used to emit a warning when a bundled dictionary fails to load in `fetchLanguageApi`.

## Notes
- `latestRequestedLocale` handles near-simultaneous navigations, such as double-clicking two language options. Without it, whichever fetch finishes last would activate a language the visitor already left. A superseded chain resolves without activating, and the guard still returns `true`.
- The bundled files are the defaults, so a build with no network still renders every language it shipped. Overrides are merged per key.
- Every activation of a not-yet-loaded locale goes through the same load path, so edited translations show however the locale was first reached.
- Because `supportedLanguages` already includes languages the API reported at boot, a language with no bundled file can still load, from overrides alone.
- A Stryker mutation-testing disable comment covers the dynamic import template, because mutating it to `""` breaks Vite's transform for every suite.

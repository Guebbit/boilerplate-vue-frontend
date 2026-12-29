---
source: src/app/guards/locale-choice.ts
source_sha256: af7decee1b3c56e35f0c1710de10fec0582b5ceee4a4d361d98c2d75b8c18e08
context_sha256: 2432c1cab85807e82accd10ae11676fa13e38353152032c575375c1b001dd3e6
generated_at: 2026-12-29T05:50:02.711913+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/guards/locale-choice.ts

## Purpose
Router guard that keeps the active i18n locale in sync with the `:locale` route param. On first use of a locale it loads the bundled dictionary plus any remote overrides. It redirects when the param is missing, unsupported, or a supported tag in the wrong casing (`/pt-br/` goes to `/pt-BR/`). A locale switch runs no cleanup step, so a screen whose server text must follow the language has to re-read it itself.

## Key elements
- **`fetchLanguageApi(locale)`** (exported) builds a locale's dictionary as `[locale, dictionary]`.
  - It dynamically imports the bundled `@/locales/${locale}.json` and merges overrides on top through `withLocaleOverrides`.
  - It always resolves and never rejects.
  - An unsupported locale returns `{}` straight away.
  - A failed import falls back to an empty base. It logs a warning only if the locale is in `bundledLocales`.
  - A language with no bundled file works from its overrides alone.
- **`localeChoice(to)`** (exported) is the guard, registered on `beforeResolve`. It returns `Promise<true | RouteLocationRaw>`, where `true` lets the navigation proceed and a route location redirects.
  1. If the locale param is missing, it redirects to the default locale.
  2. If a supported tag is in a different casing, it redirects to the canonical spelling.
  3. Otherwise it records the locale as `latestRequestedLocale`.
  4. If the locale is already in `loadedLanguages`, it activates it when it isn't current.
  5. If it is supported but not loaded, it calls `fetchLanguageApi`, then `updateLocale`, then activates it.
  6. Anything else redirects to the default locale.
- **`canonicalTag` / `supportedSpellingOf`** (internal) canonicalise tags with `Intl.getCanonicalLocales`, returning the tag unchanged if it is malformed. They match the URL segment case-insensitively against `supportedLanguages`.
- **`latestRequestedLocale` / `activateIfLatest`** (internal) prevent a stale async chain from activating a locale the visitor has already navigated away from.
- **`redirectTo(to, locale)`** (internal) keeps the route name, params, query and hash, and swaps the locale. The hash is kept because mailed links carry tokens in it.

## Relationships
- **`src/infrastructure/utils/logger.ts`**: `logger.warn` reports when a bundled dictionary fails to load.
- It also depends on modules outside the neighbor list:
  - `@/i18n` for locale state and the `changeLanguage` and `updateLocale` actions.
  - `@/infrastructure/locale-overrides.ts` for `withLocaleOverrides`.
  - `@/app/router/navigation.ts` for `readLocaleParameter`.
  - `vue-router` types.

## Notes
- Because the guard must not strand a navigation, failures degrade to an empty dictionary and fallback copy instead of rejecting.
- Concurrent navigations can settle in either order. `activateIfLatest` skips activation when a newer locale has been requested.
- The already-loaded path skips `changeLanguage` if the current locale already matches.
- Stryker mutation testing is disabled on the dynamic-import template line, because mutating it breaks Vite's transform for every suite.
- `canonicalTag` uses a `try/catch` that is exempted from the `no-restricted-syntax` ESLint rule, since `Intl.getCanonicalLocales` has no non-throwing form.

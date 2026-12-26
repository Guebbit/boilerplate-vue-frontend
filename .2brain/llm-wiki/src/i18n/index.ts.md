---
source: src/i18n/index.ts
source_sha256: 7d33185bf153daaa2ac16afac632023ac630ea846de076f3fca39cc1b4fe978c
context_sha256: 428d1bf7cabffa7edeebb12cee4d63d8716c7e971e42c0676169d328e8336f6e
generated_at: 2026-12-24T23:29:17.620990+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/index.ts

## Purpose
Core i18n runtime for the app. It tracks which languages exist, which have been loaded, and the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries (`src/locales/*.json`) are code-split per locale. The `src/i18n/` folder is meant to be liftable into its own package. It therefore knows nothing about the app's modules, Pinia or the API client. Contract-specific API overrides are layered on top elsewhere (`src/infrastructure/locale-overrides.ts`).

## Key elements
- `bundledLocales`: locale codes discovered from `src/locales/*.json` via `import.meta.glob`.
- `supportedLanguages`: starts as a copy of `bundledLocales`. It is mutable and is extended at boot by `mergeRemoteLocales` (defined outside this excerpt). It is mutated in place because other modules import the binding by value.
- `loadedLanguages`: the list of languages already fetched.
- `localeDirections`: maps a language tag to `'ltr'` or `'rtl'`, as reported by the API manifest. A missing tag is treated as `ltr`. `_changeLanguage` reads it to set `<html dir>`.
- `localeNativeNames`: maps a language tag to the language's own name (e.g. "Español"), filled from the manifest. `AppLanguageSwitcher.vue` reads it.
- `TranslationDictionaries`: the type of a locale's message tree. It is nested groups of strings, with string and group arrays allowed as leaves.
- `registerLocaleContributors(loadersByLocale)`: installs per-locale loaders for module-contributed dictionaries. It replaces rather than appends. It must run before the first locale load, and in the app that call is in `src/main.ts`.
- `onLocaleLoadError(handler)`: installs the single callback that is told when a bundled dictionary fails to load. It stays silent until set.
- `i18n`: the vue-i18n instance, created with `legacy: false`.
  - Its locale comes from `APP_DEFAULT_LOCALE` in `window.__APP_CONFIG`, then `VITE_APP_DEFAULT_LOCALE`, then `'en'`.
  - Its fallback locale comes from `APP_FALLBACK_LOCALE`, then `VITE_APP_FALLBACK_LOCALE`, then `'en'`.
  - It defines a `customSnakeCase` modifier that replaces spaces with underscores.
- `translate(key, named?)`: key lookup against the active locale outside component setup. The Zod schemas use it inside error thunks that are evaluated at parse time. It does not re-translate errors already on screen.
- `_loadLocale(i18n, locale)`:
  - If the locale is already loaded, it just switches to it.
  - If the locale is supported, it dynamically imports `@/locales/${locale}.json`, calls `_updateLocale` with the result, then calls `_changeLanguage`.
  - On import failure, it calls the error handler and switches to `getDefaultLocale()`.
  - An unsupported locale also falls back to `getDefaultLocale()`.
- `mergeDictionaries(base, extra)`: a non-mutating deep merge built on lodash `mergeWith` over a `structuredClone` of `base`. Nested objects are merged and arrays are replaced whole, matching vue-i18n's `mergeLocaleMessage`.
- Further exports exist (`_updateLocale`, `_changeLanguage`, `getDefaultLocale`, a reader for a language's bundled dictionary), but the file is only partly visible here.

## Relationships
- `src/i18n/language-label.ts` and `src/i18n/router-link.ts` are sibling files in the same package. Their exact interactions are not visible in this excerpt.
- `src/infrastructure/utils/logger.ts` is not imported here. The file avoids app imports, so `onLocaleLoadError` lets the composition root pass logging in.
- `src/kernel/registry.ts` is not imported here. `registerLocaleContributors` receives the enabled modules' dictionary loaders from the composition root, because `infrastructure` may not import `@/modules`.
- Imports only `vue`, `vue-i18n` and `lodash-es`.
- It reads `window.__APP_CONFIG` directly instead of importing `@/infrastructure/runtime-config`, to stay self-contained.

## Notes
- Do not reassign `supportedLanguages`. It must be mutated, because importers hold the binding by value.
- There is deliberately no env-based list of languages. The folder knows what shipped and the API knows what has been translated.
- Stryker mutation testing is disabled on the glob and the dynamic import template. Vite needs static string literals there, and mutating them breaks the transform.
- If `registerLocaleContributors` is skipped, module keys render as their own names.
- A dictionary fetched from a server must be registered with `updateLocale` before `_loadLocale` runs for it. `_loadLocale` only imports files for supported locales that are not yet loaded.

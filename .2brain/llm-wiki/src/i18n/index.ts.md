---
source: src/i18n/index.ts
source_sha256: 09d396d6cbeeee72e135a1f6ca0e67468ad2a40d3f6b53e9c69927e550d8f17a
context_sha256: 428d1bf7cabffa7edeebb12cee4d63d8716c7e971e42c0676169d328e8336f6e
generated_at: 2026-12-14T09:54:39.767035+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/index.ts

## Purpose
Core i18n runtime: it tracks which languages exist, which are loaded, and runs the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries are code-split per locale. The file is deliberately self-contained, so `src/i18n/` can be lifted into its own package. It has no knowledge of the app's modules, Pinia or the API client. API-stored overrides are layered on at the edges by code outside this folder.

## Key elements
- `bundledLocales`: locale codes discovered by globbing `/src/locales/*.json` at build time.
- `supportedLanguages`: starts as a copy of `bundledLocales` and is extended at boot by `mergeRemoteLocales`. It is mutable on purpose, because other modules import the binding by value.
- `loadedLanguages`: the languages already fetched.
- `localeDirections`: maps language tag to `'ltr' | 'rtl'`. It is filled from the API manifest, and a missing tag means `ltr`. `_changeLanguage` reads it to set `<html dir>`.
- `localeNativeNames`: maps language tag to the language's own name, filled from the API manifest. `AppLanguageSwitcher.vue` reads it.
- `TranslationDictionaries`: the type of a message tree. Leaves can be strings or string arrays.
- `registerLocaleContributors(loadersByLocale)`: installs the per-locale dictionary loaders that enabled modules contribute. It replaces any previous set rather than appending.
- `onLocaleLoadError(handler)`: installs the single callback that hears about a bundled dictionary failing to load. It also replaces rather than appends.
- `i18n`: the shared vue-i18n instance, created with `legacy: false`. It has a `customSnakeCase` modifier.
- `translate(key, named?)`: a translation lookup against the active locale that works outside component setup. It is intended for Zod schema message thunks, which are evaluated at parse time.
- `_loadLocale(i18n, locale)`: if the locale is already loaded, it just activates it. If the locale is supported but not loaded, it dynamically imports `@/locales/${locale}.json`, merges it through `_updateLocale`, then calls `_changeLanguage`. Unsupported locales and failed imports fall back to `getDefaultLocale()`. Import failures are reported to the load-error handler.
- `mergeDictionaries(base, extra)`: a non-mutating deep merge via lodash `mergeWith` on a `structuredClone` of `base`. Nested objects combine, but arrays and other leaves are replaced whole.
- `_updateLocale`, `_changeLanguage`, `getDefaultLocale`: referenced in the visible code. Their definitions fall outside the portion shown here.

## Relationships
- `src/kernel/registry.ts`: not referenced in the visible portion of this file. The comments say module dictionary loaders reach this file through `registerLocaleContributors`, called from the composition root.
- `src/infrastructure/utils/logger.ts`: the file cannot import the logger. The composition root, which owns the logger, wires it in through `onLocaleLoadError`.
- `src/i18n/language-label.ts` and `src/i18n/router-link.ts`: no interaction is visible in the shown portion.

## Notes
- Call `registerLocaleContributors` before the first `loadLocale`. Otherwise module keys render as their own names.
- The runtime defaults for locale and fallback locale come from `window.__APP_CONFIG` (`APP_DEFAULT_LOCALE`, `APP_FALLBACK_LOCALE`). If those are unset, it uses `VITE_APP_DEFAULT_LOCALE` and `VITE_APP_FALLBACK_LOCALE`, then `'en'`. The file reads the global directly, rather than importing `runtime-config`, to stay portable.
- There is intentionally no env list of languages. The folder and the API are the only sources of truth.
- `translate` does not re-translate errors already on screen. Pass `{ revalidateOn: locale }` to `useStructureFormValidation` for that.
- The `import.meta.glob` and dynamic `import()` template literals carry Stryker mutation-disable comments, because Vite requires static literals there.

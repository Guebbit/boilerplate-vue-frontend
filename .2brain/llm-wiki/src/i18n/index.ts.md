---
source: src/i18n/index.ts
source_sha256: 09d396d6cbeeee72e135a1f6ca0e67468ad2a40d3f6b53e9c69927e550d8f17a
context_sha256: 428d1bf7cabffa7edeebb12cee4d63d8716c7e971e42c0676169d328e8336f6e
generated_at: 2026-12-14T08:06:43.117612+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/index.ts

## Purpose
Core i18n runtime for the app. It tracks which languages exist, which are loaded, and the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries are code-split per locale. It is written to be self-contained so `src/i18n/` can be lifted out into its own package. It knows nothing about modules, Pinia or the generated API client, and it reads runtime config straight from `window.__APP_CONFIG`. API-stored overrides are layered on top elsewhere, outside this package.

## Key elements
- `bundledLocales`: locale codes discovered from `/src/locales/*.json` via `import.meta.glob`.
- `supportedLanguages`: starts as a copy of `bundledLocales` and is mutated at boot by `mergeRemoteLocales` to add API-offered languages. It is deliberately mutable because many modules import the binding by value.
- `loadedLanguages`: the list of languages already fetched.
- `localeDirections`: `'ltr' | 'rtl'` per language tag, filled from the API manifest. A tag missing from it is treated as `ltr`. `_changeLanguage` uses it to set `<html dir>`.
- `localeNativeNames`: each language's own name for itself, filled from the API manifest. The language switcher component reads it.
- `TranslationDictionaries`: the message-tree type. It allows nested groups, strings and arrays (arrays are needed for paragraph and FAQ lists rendered via `tm()`/`rt()`).
- `registerLocaleContributors(loadersByLocale)`: installs per-locale lazy loaders for module dictionaries. It replaces rather than appends. It must be called before the first `loadLocale`, otherwise module keys render as their own names.
- `onLocaleLoadError(handler)`: installs the single callback that hears about a bundled dictionary failing to load. It replaces rather than appends. Until it is wired, failures are silent.
- `i18n`: the app-wide `createI18n` instance, with `legacy: false`. Its default and fallback locale come from `APP_DEFAULT_LOCALE`/`APP_FALLBACK_LOCALE` runtime config, then `VITE_APP_*` env, then `'en'`. It defines a `customSnakeCase` modifier.
- `translate(key, named?)`: a `t` lookup against the active locale that works outside component setup. It is used by Zod schema error thunks, which resolve at parse time. It does not re-translate errors already on screen.
- `_loadLocale(i18n, locale)`: the entry point for activating a locale.
  - If the locale is already loaded, it just changes language.
  - If the locale is supported, it dynamically imports `@/locales/<locale>.json`, runs `_updateLocale` (which merges module dictionaries on top), then `_changeLanguage`.
  - If the locale is unsupported or the import fails, it falls back to `getDefaultLocale()`. A failed import also calls the error handler.
- `mergeDictionaries(base, extra)`: a deep merge that does not mutate its inputs (it clones `base`). Nested objects combine, but arrays and other leaves in `extra` replace the base value wholesale.
- The file continues past the shown excerpt. It also references `_changeLanguage`, `_updateLocale`, `getDefaultLocale`, `mergeRemoteLocales` and a function that returns a bundled dictionary without touching the running instance. Those definitions are not visible here.

## Relationships
- `src/kernel/registry.ts` and `src/infrastructure/utils/logger.ts`: the file says the composition root supplies the module loaders and the logger-backed error handler, because this tier cannot import `@/modules` or the app logger. The excerpt does not show this file importing either neighbour.
- `src/i18n/language-label.ts` and `src/i18n/router-link.ts`: the visible part of this file has no direct interaction with them.

## Notes
- The only imports are `vue`, `vue-i18n` and `lodash-es`. The runtime-config read is intentionally duplicated from `@/infrastructure/runtime-config` to keep the package free of app dependencies.
- The `import.meta.glob` string and the dynamic import template carry `Stryker disable` comments. Vite needs static literals there, and Stryker's string mutation breaks the build.
- Several exports and comments are tagged `[on build]` (`bundledLocales`, `loadedLanguages`).
- The configured language list has no env source on purpose. The folder says what shipped and the API says what is translated.

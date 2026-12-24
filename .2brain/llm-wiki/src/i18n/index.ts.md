---
source: src/i18n/index.ts
source_sha256: 7d33185bf153daaa2ac16afac632023ac630ea846de076f3fca39cc1b4fe978c
context_sha256: 428d1bf7cabffa7edeebb12cee4d63d8716c7e971e42c0676169d328e8336f6e
generated_at: 2026-12-24T23:18:30.026032+00:00
model: claude-code:claude-sonnet-5-5
---

# src/i18n/index.ts

## Purpose
Core i18n runtime for the app. It tracks which languages exist, which are loaded, and the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries (`src/locales/*.json`) are code-split per locale. The `src/i18n/` folder is meant to be liftable into its own package, so this file knows nothing about modules, Pinia or the API client. API-stored overrides are layered on top from outside this package, at the app's edges.

## Key elements
- `bundledLocales`: locale codes found by `import.meta.glob('/src/locales/*.json')`. The glob must stay a static literal, so it is exempt from Stryker mutation.
- `supportedLanguages`: the languages offered, loaded or not. It starts as `bundledLocales` and is extended at boot by `mergeRemoteLocales`. It is deliberately not driven by an env list.
- `loadedLanguages`: the languages already fetched.
- `localeDirections`: `ltr`/`rtl` per language tag, from the API manifest. A tag that is missing is treated as `ltr`. `_changeLanguage` reads it to set `<html dir>`.
- `localeNativeNames`: each language's own name for itself, from the API manifest. A language switcher component reads it.
- `registerLocaleContributors(loadersByLocale)`: installs the per-locale dictionary loaders that enabled modules contribute. It replaces any previous set, and must run before the first `loadLocale`.
- `onLocaleLoadError(handler)`: installs the single callback that hears about a bundled dictionary failing to load. It replaces any previous one.
- `i18n`: the shared `createI18n` instance, in composition mode (`legacy: false`).
  - Its default and fallback locales come from `window.__APP_CONFIG` (`APP_DEFAULT_LOCALE`, `APP_FALLBACK_LOCALE`), then `VITE_APP_*`, then `'en'`.
  - It defines a `customSnakeCase` modifier, which replaces spaces with underscores.
- `translate(key, named?)`: looks up a key in the active locale outside component setup. Zod schemas use it inside error thunks, so messages are resolved at parse time.
- `_loadLocale(i18n, locale)`: the loading entry point.
  - An already loaded locale is just activated.
  - A supported one is dynamically imported from `@/locales/${locale}.json`, merged through `_updateLocale`, then activated.
  - An unsupported locale, or a failed import, falls back to `getDefaultLocale()`. A failed import also calls the error handler.
- `mergeDictionaries(base, extra)`: a deep merge that does not mutate its inputs. Nested objects combine, and arrays and other leaves are replaced whole.
- `TranslationDictionaries`: the type of a locale's message tree. It allows nested groups, strings, and arrays of strings or groups.
- Doc comments in the visible part of the file also reference `_changeLanguage`, `_updateLocale`, `getDefaultLocale`, `mergeRemoteLocales` and `fetchRemoteLocales`. Their definitions fall outside the visible portion of the file.

## Relationships
- `src/infrastructure/utils/logger.ts`: this file does not import the logger. The file says the app's logger is wired in from the composition root through `onLocaleLoadError`, so that `src/i18n` imports nothing outside itself.
- `src/kernel/registry.ts`: the module registry sits in the app's composition root. `registerLocaleContributors` exists because `infrastructure` may not import `@/modules`, so the composition root passes in the modules' dictionary loaders.
- `src/i18n/language-label.ts`, `src/i18n/router-link.ts`: sibling files in the same self-contained package. The visible part of this file does not show how they interact with it.

## Notes
- `supportedLanguages` and `loadedLanguages` are mutable arrays that are mutated in place. Many modules import them by value, so reassigning them would leave those modules on the boot-time list.
- If `registerLocaleContributors` is never called, module keys render as their own names. If no `onLocaleLoadError` handler is set, load failures are silent.
- Dictionaries fetched from a server must be registered with `updateLocale` before `_loadLocale` runs. A locale that is supported but not bundled has no file to import.
- `translate` does not re-translate an error that is already on screen. Pass `{ revalidateOn: locale }` to `useStructureFormValidation` for that.
- The runtime config is read from `globalThis.__APP_CONFIG` on purpose, and not through `@/infrastructure/runtime-config`. This keeps the package free of app dependencies.

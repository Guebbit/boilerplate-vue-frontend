---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/i18n/
files: 5
updated: 2026-12-24T23:37:51.081492+00:00
---

# src/i18n/

## Purpose

`src/i18n/` is the app's internationalization runtime. It tracks which languages exist and which are loaded, and it runs the load/activate/merge pipeline that every locale switch goes through. It also holds small locale-aware helpers: language and country display labels, locale-prefixed router locations, and a test-only pseudo-locale. The folder is meant to be liftable into its own package. It knows nothing about modules, Pinia or the API client. API-stored overrides are layered on top from outside, at the app's edges.

## Key parts

- **`index.ts`**: the core runtime. It manages available and loaded languages and the load, activate and merge steps for a locale switch. Bundled dictionaries in `src/locales/*.json` are code-split per locale.
- **`language-label.ts` and `country-label.ts`**: plain functions that produce display names for picker options.
  - `language-label.ts` was factored out of `AppLanguageSwitcher.vue`, so the label logic doesn't need a mounted component.
  - `country-label.ts` is the country counterpart. It labels the country pickers' options and, through `formatCountry`, printed addresses. It uses the browser's built-in `Intl.DisplayNames`, so it adds no dependency.
- **`router-link.ts`**: rewrites any vue-router location so it carries the current locale.
  - String and `path` locations get the locale prefixed onto the path.
  - Named locations get `params.locale` injected.
  - The two forms are handled separately because vue-router ignores `params` when `path` is present.
- **`pseudo.ts`**: defines the test-only pseudo-locale `en-XA`. It renders English as accented, longer text wrapped in `⟦ ⟧`, so testers can spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`). It rewrites vue-i18n's output after translation, so message syntax (`{named}`, `|` plurals, `@:links`) is already resolved.

## How it connects

The dependency graph links this module to `src/infrastructure/utils/` and `src/kernel/`. The supplied evidence doesn't say which symbols are used from either one. The documented design keeps the runtime independent of modules, Pinia and the API client. Anything that depends on those, such as API-stored overrides, is applied from outside this package. Bundled dictionaries come from `src/locales/`. The label helpers serve UI pickers such as the language switcher and country pickers. `router-link.ts` builds on vue-router location semantics.

## Where to start

- **`src/i18n/index.ts`**: the load/activate/merge pipeline and the module's boundaries.
- **`src/i18n/router-link.ts`**: a short file that shows how locale reaches routing, including the path-versus-named-location distinction.

## Connected modules
```mermaid
flowchart LR
    m_src_i18n["src/i18n/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_i18n --- m_src_infrastructure_utils
    m_src_i18n --- m_src_kernel
    style m_src_i18n stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `src/i18n/country-label.ts` — Provides a country's display name localized in the viewing language. It is the country counterpart of `languageLabel` in `language-label.ts`. It labels the country pickers' options and, through `formatCountry`, printed addresses. It uses the browser's built-in `Intl.DisplayNames`, so it needs no dependency.
- `src/i18n/index.ts` — Core i18n runtime for the app. It tracks which languages exist, which are loaded, and the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries (`src/locales/*.json`) are code-split per locale. The `src/i18n/` folder is meant to be liftable into its own package, so this file knows nothing about modules, Pinia or the API client. API-stored overrides are layered on top from outside this package, at the app's edges.
- `src/i18n/language-label.ts` — Provides a plain function that produces the display name for a language in a picker option. It was factored out of `AppLanguageSwitcher.vue` so the label logic is a standalone function rather than a component that has to be mounted.
- `src/i18n/pseudo.ts` — Defines the pseudo-locale `en-XA`, a test-only locale that renders English as accented, longer text wrapped in `⟦ ⟧`. It lets testers spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`) without a translator. It rewrites vue-i18n's output after translation, so message syntax (`{named}`, `|` plurals, `@:links`) is already resolved.
- `src/i18n/router-link.ts` — Rewrites any vue-router location so it carries the current locale. String and `path`-based locations get the locale prefixed onto the path. Named locations get `params.locale` injected. The two forms need different handling because vue-router ignores `params` whenever `path` is present.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

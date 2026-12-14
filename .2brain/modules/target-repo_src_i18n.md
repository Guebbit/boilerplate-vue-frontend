---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/i18n/
files: 5
updated: 2026-12-14T09:36:43.242780+00:00
---

# src/i18n/

## Purpose

`src/i18n/` is the app's self-contained internationalization layer. It tracks which languages exist and which are loaded, and it runs the load/activate/merge pipeline that every locale switch goes through. It also holds the locale-aware helpers the UI needs: language and country display names, locale-prefixed router locations, and a test-only pseudo-locale. It is written so the directory could be lifted out into its own package.

## Key parts

- **`index.ts`**: the core runtime. It manages available and loaded languages and handles activating and merging locales. Bundled dictionaries are code-split per locale. It reads runtime config directly from `window.__APP_CONFIG`. It knows nothing about modules, Pinia or the generated API client, so API-stored overrides are layered on top elsewhere.
- **`language-label.ts`** and **`country-label.ts`**: plain functions that produce localized display names for picker options.
  - `languageLabel` was factored out of `AppLanguageSwitcher.vue` so it no longer requires mounting a component.
  - The country version uses the browser's built-in `Intl.DisplayNames`, so it adds no dependency. It also feeds `formatCountry` for printed addresses.
- **`router-link.ts`**: rewrites a vue-router location so it carries the current locale. String and `path` locations get the locale prefixed onto the path. Named locations get `params.locale` injected. The two cases are handled differently because vue-router ignores `params` when `path` is present.
- **`pseudo.ts`**: defines the test-only `en-XA` locale, which renders English as accented, longer text wrapped in `⟦ ⟧`. A missing `⟧` signals truncation, and a missing `⟦` signals a hardcoded or untranslated string. It rewrites vue-i18n's output after translation, so `{named}`, `|` plurals and `@:links` are already resolved.

## How it connects

The dependency graph lists `src/infrastructure/utils/` and `src/kernel/` as related modules. The module descriptions don't say which files use them or how, so check the imports before relying on a specific relationship. What the descriptions do say is that `src/i18n/` deliberately has no dependency on modules, Pinia or the generated API client. Consumers such as `AppLanguageSwitcher.vue`, the country pickers and `formatCountry` call into it. API-stored overrides are applied outside this package.

## Where to start

- **`index.ts`**: it defines the load/activate/merge pipeline that everything else in the module builds on.
- **`router-link.ts`**: read it next if you work with routing. Its string/`path` versus named-location handling is the least obvious behavior here.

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

[[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_kernel|src/kernel/]]

## Files
- `src/i18n/country-label.ts` — Provides a country's display name localized in the viewing language. It is the country counterpart of `languageLabel` in `language-label.ts`. It labels the country pickers' options and, through `formatCountry`, printed addresses. It uses the browser's built-in `Intl.DisplayNames`, so it needs no dependency.
- `src/i18n/index.ts` — Core i18n runtime for the app. It tracks which languages exist, which are loaded, and the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries are code-split per locale. It is written to be self-contained so `src/i18n/` can be lifted out into its own package. It knows nothing about modules, Pinia or the generated API client, and it reads runtime config straight from `window.__APP_CONFIG`. API-stored overrides are layered on top elsewhere, outside this package.
- `src/i18n/language-label.ts` — Provides a plain function that produces the display name for a language in a picker option. It was factored out of `AppLanguageSwitcher.vue` so the label logic is a standalone function rather than a component that has to be mounted.
- `src/i18n/pseudo.ts` — Defines the pseudo-locale `en-XA`, a test-only locale that renders English as accented, longer text wrapped in `⟦ ⟧`. It lets testers spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`) without a translator. It rewrites vue-i18n's output after translation, so message syntax (`{named}`, `|` plurals, `@:links`) is already resolved.
- `src/i18n/router-link.ts` — Rewrites any vue-router location so it carries the current locale. String and `path`-based locations get the locale prefixed onto the path. Named locations get `params.locale` injected. The two forms need different handling because vue-router ignores `params` whenever `path` is present.

---
[[target-repo_INDEX|← target-repo index]]

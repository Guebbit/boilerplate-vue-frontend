---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/
files: 19
updated: 2026-12-29T06:22:32.869269+00:00
---

# src/

## Purpose

`src/` is the application's front-end source: a Vue app built with Vite. Its main job is to be the composition root. It wires shared infrastructure (Pinia, router, i18n, Vuetify, vue-query, HTTP interceptors) to the data contributed by whichever domain modules are enabled in this build. It also holds a few cross-cutting pieces: the i18n runtime, shared UI primitives, generated-type barrels, and the `antibot` module.

## Key parts

- **Entry and composition**
  - `main.ts` installs infrastructure, collects what the enabled modules contribute (dictionaries, locale overrides, session credential, audit and event targets, response schemas, slots), and boots as a single promise chain. The response-schema contract loads lazily after mount.
  - `App.vue` is deliberately near-empty. It renders the current route, a screen-reader live region that announces page changes, and the app-wide theme-colour behaviour.
  - `modules.ts` is a generated list of the domain modules in this build. Adding or removing a folder under `src/modules/` and running `npm run regenerate` updates it.
- **`i18n/`** is designed to be liftable into its own package, so it knows nothing about app modules, Pinia or the API client.
  - `index.ts` is the runtime. It tracks available and loaded languages and runs the load/activate/merge pipeline for every locale switch. Bundled dictionaries are code-split per locale.
  - `language-label.ts` and `country-label.ts` produce localized display names for pickers. `formatCountry` uses the country labels for printed addresses.
  - `router-link.ts` adds the current locale to vue-router locations. Path-based and string locations get a locale path prefix. Named locations get `params.locale`.
  - `pseudo.ts` defines the dev/test-only `en-XA` pseudo-locale. It exposes truncation and untranslated strings.
- **`ui/`** holds shared UI building blocks.
  - `dialog.ts` is the `useDialogStore` Pinia store. It is an async replacement for `confirm()` that has no Vuetify dependency.
  - `directives/focusable-scroll.ts` makes a `v-table`'s inner scroll area keyboard-focusable and labelled.
  - `types.ts` holds shared types only.
- **`modules/antibot/`** is a route-less UI module.
  - `module.ts` is its manifest. It contributes the `HumanCheck` widget to the `human-check` slot and adds a storage note to the privacy page.
  - `HumanCheck.vue` renders the vendor widget configured in `GET /config` (none, ALTCHA or Turnstile). It emits `solved` with a token and never calls the route it protects.
  - `TurnstileStorageNote.vue` appears only when Turnstile is the active provider.
  - `config.ts` returns the `antibot` section of the public config.
  - `index.ts` is the public barrel that sibling modules import from.
- **Types and ambient declarations**
  - `types/index.ts` re-exports the generated REST client (Orval) and AsyncAPI feed types as `@/types`.
  - `globals.d.ts` declares identifiers that Vite's `define` replaces at build time.
  - `vite-env.d.ts` types every `import.meta.env.VITE_*` key. `.env-example` documents what each variable means.

## How it connects

- **`src/kernel/`**: modules contribute to the app through `src/kernel/registry.ts`, and `main.ts` and `App.vue` consume those contributions instead of naming modules directly.
- **`src/infrastructure/utils/`**: this is a listed dependency of `src/`. Related infrastructure includes `src/infrastructure/locale-overrides.ts`, which layers contract-specific API overrides on top of the i18n runtime. The `antibot` module's config lives in the module rather than in `src/infrastructure/http/antibot.ts`.
- **Repository root**: `.env-example` is the source of truth that `vite-env.d.ts` mirrors. The `npm run regenerate` script produces `modules.ts`. Vite's `define` option supplies the globals declared in `globals.d.ts`.

## Where to start

- `src/main.ts` shows how the whole app is assembled and in what order.
- `src/modules/antibot/module.ts` is a small, complete example of how a domain module plugs into the app. Read it together with `src/modules.ts`.

## Connected modules
```mermaid
flowchart LR
    m_src["src/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src --- m_src_infrastructure_utils
    m_src --- m_src_kernel
    style m_src stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]]

## Files
- `src/App.vue` — The root Vue component and deliberately near-empty composition root. It renders the current route and a screen-reader live region that announces page changes, and it applies the app-wide theme-colour behaviour. Everything else the app needs is installed in `src/main.ts` or contributed by modules through `src/kernel/registry.ts`.
- `src/globals.d.ts` — Ambient type declarations for globals that Vite's `define` option replaces with literal values at build time. These identifiers don't exist at runtime, so they are declared here for the type checker instead of being imported.
- `src/i18n/country-label.ts` — Provides a single helper that turns an ISO 3166-1 alpha-2 country code into a country name localized in the current viewing language. It labels the options in the country pickers and, through `formatCountry`, printed addresses. Its doc comment describes it as the same idea as `languageLabel` in `language-label.ts`.
- `src/i18n/index.ts` — Core i18n runtime for the app. It tracks which languages exist, which have been loaded, and the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries (`src/locales/*.json`) are code-split per locale. The `src/i18n/` folder is meant to be liftable into its own package. It therefore knows nothing about the app's modules, Pinia or the API client. Contract-specific API overrides are layered on top elsewhere (`src/infrastructure/locale-overrides.ts`).
- `src/i18n/language-label.ts` — Produces the display name for a language in a picker (e.g. a language switcher). It was factored out of `AppLanguageSwitcher.vue` so the labelling logic is a plain function rather than something that requires mounting a component.
- `src/i18n/pseudo.ts` — Defines the pseudo-locale `en-XA`, which renders English as accented, longer-looking text wrapped in `⟦ ⟧`. It lets testers spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`) without a translator. It works on the output side, through vue-i18n's post-translation hook, so no message syntax is parsed here. It is meant for development and testing only.
- `src/i18n/router-link.ts` — Rewrites any vue-router location so it carries the current locale. String and `path`-based locations get a locale path prefix, while named locations get `params.locale` injected. The two forms need different handling because vue-router ignores `params` when `path` is present.
- `src/main.ts` — The application entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, vue-query, HTTP interceptors) to the data contributed by enabled modules (locale dictionaries, locale overrides, session credential, audit and event targets, audit flags, response schemas, slots). It then boots the app as a single promise chain, so no step can race the next. The response-schema contract loads lazily after mount instead of joining that chain.
- `src/modules.ts` — The registry of which domain modules this build serves. It contains no module names itself: the list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- `src/modules/antibot/components/HumanCheck.vue` — A provider-neutral human-challenge widget. On mount it reads the `antibot` config from `GET /config` and renders the active vendor's widget: nothing for `none`, ALTCHA's web component for `altcha`, or Cloudflare Turnstile for `turnstile`. When a visitor passes, it emits `solved` with a token. The hosting form attaches that token to its own submit (as `antibot-challenge-token`, via `withAntibotToken`). This component never calls the route it protects.
- `src/modules/antibot/components/TurnstileStorageNote.vue` — A small Vue component that adds a note to the cookies-and-storage table naming Cloudflare as a third party. It appears only when the configured human check is Cloudflare Turnstile. For any other provider, or while the public config is unknown, it renders nothing.
- `src/modules/antibot/config.ts` — Exposes the active human-check (antibot) provider configuration for this module. It reads the deployment's public config and returns the `antibot` section. The module's own widget and storage note use it, so it lives here and not in `src/infrastructure/http/antibot.ts`.
- `src/modules/antibot/index.ts` — Public barrel for the `antibot` module. It lists everything sibling modules may import from it, so they don't have to reach into the module's internals or copy its logic.
- `src/modules/antibot/module.ts` — App-module manifest for the `antibot` module, a route-less UI module. It contributes the human-check widget to the `human-check` slot, which every form that sends an antibot token renders. It also adds a note to the privacy page's storage table.
- `src/types/index.ts` — A barrel file that gathers the app's generated types behind one import path, `@/types`. It combines the Orval-generated REST client types with the generated AsyncAPI feed types. Types owned by a single module (`realtime`, `webhooks`) are not kept here. They live in that module's own types file.
- `src/ui/dialog.ts` — A Pinia store (`useDialogStore`) that provides an async, themeable replacement for `globalThis.confirm()`. Callers push a confirmation request and await a promise. A separate host component renders the queue and answers it. The store has no Vuetify dependency and builds no UI, so it can be tested in jsdom without a component tree.
- `src/ui/directives/focusable-scroll.ts` — Vue directive that makes the horizontally scrolling area inside a Vuetify `v-table` reachable by keyboard and named for screen readers. `v-table` scrolls inside an inner `.v-table__wrapper` div that offers no way to focus or label it, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive is applied to the `v-table` and configures that inner div.
- `src/ui/types.ts` — Shared UI-layer types for organisms and molecules. They live in their own module so neither side of the union has to import the other. The file contains only types, with no runtime code.
- `src/vite-env.d.ts` — Ambient type declarations for Vite environment variables. It lists every `import.meta.env.VITE_*` key the app reads, so reading an undeclared key is a compile error instead of an implicit `any`. `.env-example` is the source of truth for what each variable means and what it defaults to. This file only states the types.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

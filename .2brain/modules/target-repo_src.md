---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/
files: 28
updated: 2026-12-14T12:52:28.529820+00:00
---

# src/

## Purpose

`src/` is the frontend application root. It holds the entry point and composition root (`main.ts`, `App.vue`, `modules.ts`), the kernel that defines how feature modules plug in, a self-contained i18n runtime, and the shared UI foundation (Vuetify setup, dialog store, a11y helpers). The domain features themselves live in `src/modules/`. This folder wires them to the infrastructure and gives them the contracts they use.

## Key parts

- **Composition root**
  - `main.ts` installs pinia, router, i18n, vuetify and the http interceptors. It hands the enabled modules' data (locale dictionaries, response schemas, audit targets and flags, session credential, slots) down to infrastructure. It then boots the app as one promise chain: pseudo-locale registration, remote-locale merge, mount, observability init and a readiness signal.
  - `App.vue` is deliberately near-empty. It renders the current route, a screen-reader live region that announces page changes, and the theme-colour behaviour.
  - `modules.ts` lists the enabled modules. The list is generated, so adding or removing a folder under `src/modules/` and running `npm run regenerate` changes the build.
- **`kernel/`** is the module system.
  - `registry.ts` defines the `AppModule` contract: routes, nav, tours, audit and event link targets, and dev-panel content.
  - `slots.ts` provides extension points. An owner module calls `useSlot`, and contributors declare components in their manifest, so owners never import contributors.
  - `route-access.ts` holds the single rule for whether a visitor may enter a route. The router guard, nav, History link and the api-keys revoke audit link all use it.
  - `route-link.ts` builds route locations only when `router.hasRoute` finds the name.
  - `audit-flags.ts`, `record-routes.ts`, `history-link.ts` and `inbox-notices.ts` are boot-time lookups and readers. They let observability and the bell read module-owned data without importing those modules.
  - `use-badge-refresh.ts` is a composable that decides when a nav badge re-reads its count. It reacts to route change, tab visibility, viewer change and staff notices, and never uses a timer.
- **`i18n/`** is a liftable runtime with no knowledge of modules, Pinia or the API client.
  - `index.ts` tracks languages and runs the load, activate and merge pipeline, with dictionaries code-split per locale.
  - `country-label.ts` and `language-label.ts` produce localized picker labels.
  - `router-link.ts` adds the current locale to route locations.
  - `pseudo.ts` defines the dev/test-only `en-XA` pseudo-locale.
- **`ui/`** is the shared UI layer.
  - `vuetify/` has `index.ts` (the single Vuetify instance and component defaults), `theme.ts` (colours as plain data), `breakpoints.ts` (thresholds mirroring Tailwind's), `icons.ts` (lucide as the icon set) and `field-error.ts` (sets `error-messages` and `aria-invalid`).
  - `dialog.ts` is a Pinia store giving an async replacement for `confirm()`.
  - `directives/focusable-scroll.ts` makes `v-table` scroll areas keyboard-reachable.
  - `types.ts` holds shared UI types.
- **Types and ambient declarations**: `types/index.ts` is a barrel over the generated REST (Orval) and AsyncAPI types. `globals.d.ts` and `vite-env.d.ts` declare build-time defines and `VITE_*` env keys.

## How it connects

- **`src/modules/`** (including `locales` and `observability`): `modules.ts` enumerates these modules, and `main.ts` pulls their contributions. Per the kernel docs, modules may import the kernel but the kernel and infrastructure may not import `@/modules`. Observability reads audit flags and record routes through the kernel, and `main.ts` runs its init after mount. The `locales` module's remote dictionaries are merged into the i18n runtime at boot.
- **`src/app/`**: kernel code such as `route-link.ts` is kept out of `src/app` on purpose, because modules may never import `src/app`. The kernel knows only the module system's contract, not this app's routes.
- **`src/infrastructure/utils/`**: infrastructure is the bottom tier, and `main.ts` hands module data down to it.
- **Repository root, `scripts/`, `scripts/audit/`, `docs/reference/`**: `npm run regenerate` produces `modules.ts`. `.env-example` is the source of truth for the `VITE_*` keys that `vite-env.d.ts` types. `eslint.config.ts` enforces the module boundaries. `theme.ts` is kept import-light so lint rules, scripts and specs can load it.

## Where to start

- `src/main.ts`: shows how infrastructure, modules and the boot sequence fit together.
- `src/kernel/registry.ts`: defines the `AppModule` contract that every feature module follows.

## Connected modules
```mermaid
flowchart LR
    m_src["src/"]
    m_docs_reference["docs/reference/<br/>15 files"]
    m_scripts["scripts/<br/>27 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_observability["src/modules/observability/<br/>36 files"]
    m_src --- m_docs_reference
    m_src --- m_scripts
    m_src --- m_scripts_audit
    m_src --- m_src_app
    m_src --- m_src_infrastructure_utils
    m_src --- m_src_modules_locales
    m_src --- m_src_modules_observability
    style m_src stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_docs_reference|docs/reference/]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_observability|src/modules/observability/]]

## Files
- `src/App.vue` — The root Vue component and deliberately near-empty composition root. It renders the current route and a screen-reader live region that announces page changes, and it applies the app-wide theme-colour behaviour. Everything else the app needs is installed in `src/main.ts` or contributed by modules through `src/kernel/registry.ts`.
- `src/globals.d.ts` — Ambient type declarations for globals that Vite's `define` option replaces with literal values at build time. These identifiers don't exist at runtime, so they are declared here for the type checker instead of being imported.
- `src/i18n/country-label.ts` — Provides a single helper that turns an ISO 3166-1 alpha-2 country code into a country name localized in the current viewing language. It labels the options in the country pickers and, through `formatCountry`, printed addresses. Its doc comment describes it as the same idea as `languageLabel` in `language-label.ts`.
- `src/i18n/index.ts` — Core i18n runtime: it tracks which languages exist, which are loaded, and runs the load/activate/merge pipeline that every locale switch goes through. Bundled dictionaries are code-split per locale. The file is deliberately self-contained, so `src/i18n/` can be lifted into its own package. It has no knowledge of the app's modules, Pinia or the API client. API-stored overrides are layered on at the edges by code outside this folder.
- `src/i18n/language-label.ts` — Provides a plain function that produces the display name for a language in a picker option. It is factored out so the label logic is a standalone function rather than a component that has to be mounted.
- `src/i18n/pseudo.ts` — Defines the pseudo-locale `en-XA`, which renders English as accented, longer-looking text wrapped in `⟦ ⟧`. It lets testers spot truncation (a missing `⟧`) and hardcoded or untranslated strings (no `⟦`) without a translator. It works on the output side, through vue-i18n's post-translation hook, so no message syntax is parsed here. It is meant for development and testing only.
- `src/i18n/router-link.ts` — Rewrites any vue-router location so it carries the current locale. String and `path`-based locations get a locale path prefix, while named locations get `params.locale` injected. The two forms need different handling because vue-router ignores `params` when `path` is present.
- `src/kernel/audit-flags.ts` — Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot through a registration call. This lets the audit log avoid importing the modules that raise the flags. A build without those modules simply has no flag filter, and the observability code names no flags.
- `src/kernel/history-link.ts` — Provides the link for the "History" button on a staff record page. That link points to the audit log filtered on the record (`GET /audit?target=<id>`). The link is only produced when the audit route exists in the build and the current visitor is allowed to access it. Otherwise the button stays hidden.
- `src/kernel/inbox-notices.ts` — Exposes a small reactive reader over the bell's notices. The inbox-filling module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads those rows back so a sibling, such as a counter, can follow the inbox without importing the module that fills it.
- `src/kernel/record-routes.ts` — Holds the route-name lookups that tell staff which page shows a record, for two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). The enabled modules' targets are installed once at boot. That keeps the kernel from importing `@/modules`, and keeps those readers from importing the modules that own the records.
- `src/kernel/registry.ts` — Defines the typed contract for a frontend module (`AppModule`) and the supporting types a module uses to declare what it contributes to the application: routes, navigation, tours, audit and event link targets, and development-panel content. Its docblock says `src/modules.ts` lists the enabled modules (generated from the folders), and this file turns that list into a running application. The registry deliberately uses an explicit list rather than filesystem discovery, so the build stays statically typed and tree-shakeable.
- `src/kernel/route-access.ts` — Holds the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Using one expression means they cannot disagree.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers that build a route location only when the router actually has a route with that name. A module reaching a sibling module's route by name creates a dependency that `dependsOn` cannot see, and `router.hasRoute` guards against `vue-router` throwing on an unresolved name. It lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes. Modules may import kernel but never `src/app` (module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism ("slots") of the kernel. A module *owns* a slot (a place in one of its views); other modules *contribute* components to it via their manifest's `slots` field. The owner calls `useSlot(name)` and renders whatever arrives, so dependencies run contributor → owner and the owner never imports its contributors (e.g. a product page can offer "add to cart" without `products` knowing the cart exists).
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff navigation badge should re-read its count. It is written once and shared by every badge that has its own read. Triggers are user movement (route change, tab visibility, viewer change, staff notices), never a timer. A failed read keeps the last count and notifies the person once per outage.
- `src/main.ts` — The application's entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, http interceptors) to the data contributed by enabled modules (locale dictionaries, response schemas, audit targets and flags, session credential, slots), then boots the Vue app as a single promise chain. That chain runs the pseudo-locale registration, the remote-locale merge and the mount, followed by observability init and a readiness signal. Infrastructure is the bottom tier and may not import `@/modules`, so this file hands module data down to it.
- `src/modules.ts` — The registry of which domain modules this build serves. It contains no module names itself: the list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- `src/types/index.ts` — A barrel file that gathers the app's generated types behind one import path, `@/types`. It covers the Orval-generated REST client types and the AsyncAPI feed types. It owns no types of its own.
- `src/ui/dialog.ts` — A Pinia store (`useDialogStore`) that provides an async, themeable replacement for `globalThis.confirm()`. Callers push a confirmation request and await a promise. A separate host component renders the queue and answers it. The store has no Vuetify dependency and builds no UI, so it can be tested in jsdom without a component tree.
- `src/ui/directives/focusable-scroll.ts` — Vue directive that makes the horizontally scrolling area inside a Vuetify `v-table` reachable by keyboard and named for screen readers. `v-table` scrolls inside an inner `.v-table__wrapper` div that offers no way to focus or label it, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive is applied to the `v-table` and configures that inner div.
- `src/ui/types.ts` — Shared UI-layer types for organisms and molecules. They live in their own module so neither side of the union has to import the other. The file contains only types, with no runtime code.
- `src/ui/vuetify/breakpoints.ts` — Single home for display configuration: the breakpoint thresholds and the width below which Vuetify treats a screen as "mobile". The thresholds mirror Tailwind's (defined in `src/styles/main.css`), so `useDisplay()`, `VRow`/`VCol` and Tailwind's `sm:`/`md:`/`lg:` classes agree on where the layout changes.
- `src/ui/vuetify/field-error.ts` — Provides a single helper that binds a form field's error state in two ways at once. It sets Vuetify's `error-messages`, which is the visible message. It also sets `aria-invalid`, which screen readers announce and which the form toolkit's `revealErrors()` looks for when it focuses the first invalid field. Spread the result onto a field with `v-bind`.
- `src/ui/vuetify/icons.ts` — Makes `lucide-vue-next` the icon system for Vuetify. It avoids shipping the `@mdi/font` icon-font payload and keeps the app on one icon library, the one already used in views. It exports an alias map for the icon names Vuetify components use internally, and an icon-set renderer that turns an icon into a vnode.
- `src/ui/vuetify/index.ts` — Creates and exports the app's single Vuetify instance, wiring together the theme, icon set, locale and app-wide component `defaults`. Vuetify owns colour, typography and component defaults. Tailwind owns spacing, type size, z-index and layout, and aliases the Vuetify colours (see `src/styles/main.css`). Downstream projects restyle the app by editing `src/ui/vuetify/theme.ts` and the `defaults` block here.
- `src/ui/vuetify/theme.ts` — Holds the app's Vuetify theme as plain data: the light and dark colour maps plus the settings for generated colour variations. It is kept separate from `index.ts`, which builds the Vuetify instance and pulls in styles, icons and a storage read. This file imports only a type, so lint rules, scripts and specs can load the same colours the app runs on.
- `src/vite-env.d.ts` — Ambient type declarations for Vite environment variables. It lists every `import.meta.env.VITE_*` key the app reads, so reading an undeclared key is a compile error instead of an implicit `any`. `.env-example` is the source of truth for what each variable means and what it defaults to. This file only states the types.

---
[[target-repo_INDEX|← target-repo index]]

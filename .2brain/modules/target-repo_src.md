---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/
files: 28
updated: 2026-12-19T06:52:31.704069+00:00
---

# src/

## Purpose

`src/` is the frontend application: a Vue app built on Vuetify and Tailwind. It holds the entry point and composition root, a small "kernel" that defines how domain modules plug into the app, the i18n runtime, and shared UI infrastructure (Vuetify setup, dialogs, directives). Domain features live in `src/modules/`. Everything here is generic and does not name any specific domain module.

## Key parts

- **Composition root**
  - `main.ts` wires pinia, router, i18n, vuetify and http interceptors to the data enabled modules contribute. It then boots the app in one promise chain: pseudo-locale registration, remote-locale merge, mount, observability init, readiness signal.
  - `App.vue` is deliberately near-empty. It renders the current route, a screen-reader live region that announces page changes, and the theme-colour behaviour.
  - `modules.ts` is the generated list of enabled modules. Adding or removing a folder under `src/modules/` and running `npm run regenerate` changes it.
- **Kernel (`kernel/`)**: the module contract and cross-module plumbing.
  - `registry.ts` defines `AppModule` and the types for what a module contributes.
  - `slots.ts` provides extension points. A module owns a slot and others contribute components to it, so dependencies run from contributor to owner.
  - `route-link.ts`, `route-access.ts`, `history-link.ts` and `record-routes.ts` build links to sibling routes only when they exist, and apply one shared access rule.
  - `audit-flags.ts` and `record-routes.ts` hold data that modules install once at boot. `inbox-notices.ts` and `use-badge-refresh.ts` support the notice bell and nav badges.
- **i18n (`i18n/`)**: a self-contained runtime that tracks, loads, activates and merges locales, with code-split dictionaries. It also has the `en-XA` pseudo-locale for spotting truncation and untranslated strings, locale-aware router-link rewriting, and language and country label helpers.
- **UI infrastructure (`ui/`)**
  - `vuetify/` creates the single Vuetify instance and holds the theme data, breakpoints (mirroring Tailwind's), the lucide icon set, and the `field-error` helper that sets both `error-messages` and `aria-invalid`.
  - `dialog.ts` is an async Pinia replacement for `confirm()`.
  - `directives/focusable-scroll.ts` makes scrolling `v-table` areas keyboard-reachable.
  - `types.ts` holds shared UI types.
- **Types and ambient declarations**: `types/index.ts` is a barrel over the generated REST (Orval) and AsyncAPI types. `globals.d.ts` and `vite-env.d.ts` declare build-time globals and `VITE_*` env keys.

## How it connects

- `main.ts` imports `@/modules` and hands module data (locale dictionaries, response schemas, audit targets and flags, session credential, slots) down to infrastructure. Infrastructure and the kernel may not import `@/modules`.
- Enabled modules import the kernel, but not `src/app/`, per the boundary rules in `eslint.config.ts`. That is why `route-link.ts` lives in the kernel.
- `src/modules/locales/` relates to `i18n/`. The i18n folder stays independent of modules, Pinia and the API client. API-stored overrides are layered on from outside, and `main.ts` runs the remote-locale merge.
- `src/modules/observability/` is initialised from the end of the boot chain in `main.ts`. Kernel files such as `audit-flags.ts` let it filter and badge by flags without naming them.
- `src/infrastructure/utils/` and `src/app/` are in the dependency graph as neighbouring layers, with `src/app/` off-limits to modules.
- The repository root and `scripts/` (including `scripts/audit/`) are connected through build and config. `.env-example` documents the `VITE_*` keys, `npm run regenerate` produces `modules.ts`, and `theme.ts` is plain data so scripts, lint rules and specs can load the same colours.

## Where to start

- `src/main.ts`, to see how the app boots and how infrastructure is joined to module data.
- `src/kernel/registry.ts`, for the `AppModule` contract that explains what a module can contribute.

## Connected modules
```mermaid
flowchart LR
    m_src["src/"]
    m_scripts["scripts/<br/>25 files"]
    m_scripts_audit["scripts/audit/<br/>39 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_locales["src/modules/locales/<br/>44 files"]
    m_src_modules_observability["src/modules/observability/<br/>36 files"]
    m_src --- m_scripts
    m_src --- m_scripts_audit
    m_src --- m_src_app
    m_src --- m_src_infrastructure_utils
    m_src --- m_src_modules_locales
    m_src --- m_src_modules_observability
    style m_src stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_locales|src/modules/locales/]] · [[target-repo_src_modules_observability|src/modules/observability/]]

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
- `src/kernel/registry.ts` — Defines the typed contract for a frontend module (`AppModule`) and the supporting types a module uses to declare what it contributes to the app. The module's own docblock says it turns the list of enabled modules (`src/modules.ts`, generated from the folders) into a running application. It mirrors the backend registry's idea and field names (`name`, `routes`), but uses vue-router records. Modules are listed explicitly rather than discovered from the filesystem, which keeps the list statically typed and tree-shakeable. Enabling or disabling a module is a one-line edit.
- `src/kernel/route-access.ts` — Holds the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Using one expression means they cannot disagree.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a *sibling* module's route by name, but only when that route exists in the current build. A module reaching a sibling's route is a dependency `dependsOn` cannot see, so `router.hasRoute` guards against `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows nothing about this app's own routes, and modules may import kernel but not `src/app` (module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism ("slots") of the kernel. A module *owns* a slot (a place in one of its views); other modules *contribute* components to it via their manifest's `slots` field. The owner calls `useSlot(name)` and renders whatever arrives, so dependencies run contributor → owner and the owner never imports its contributors (e.g. a product page can offer "add to cart" without `products` knowing the cart exists).
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff navigation badge should re-read its count. It is written once and shared by every badge that has its own read. Triggers are user movement (route change, tab visibility, viewer change, staff notices), never a timer. A failed read keeps the last count and notifies the person once per outage.
- `src/main.ts` — The application's entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, http interceptors) to the data contributed by enabled modules (locale dictionaries, response schemas, audit targets and flags, session credential, slots), then boots the Vue app as a single promise chain. That chain runs the pseudo-locale registration, the remote-locale merge and the mount, followed by observability init and a readiness signal. Infrastructure is the bottom tier and may not import `@/modules`, so this file hands module data down to it.
- `src/modules.ts` — The registry of which domain modules this build serves. It contains no module names itself: the list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- `src/types/index.ts` — A barrel file that exposes the app's generated types through one import path, `@/types`. It combines the Orval-generated REST client types with the generated AsyncAPI feed types. It owns no types itself.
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

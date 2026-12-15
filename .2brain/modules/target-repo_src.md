---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/
files: 9
updated: 2026-12-15T05:45:53.825870+00:00
---

# src/

## Purpose

`src/` is the application root of the Vue frontend. It holds the entry point and composition root, the root component, the registry of enabled domain modules, and a small shared UI and typing layer. Most of the app's behavior lives elsewhere, in the domain modules under `src/modules/` and in the infrastructure code. This directory wires those pieces together and boots the app.

## Key parts

- **Boot and wiring**
  - `main.ts` is the composition root. It sets up pinia, router, i18n, vuetify and vue-query. It then feeds them the data that enabled modules contribute: locale dictionaries and overrides, the session credential, audit flags and targets, event targets, response schemas and slots. The whole boot runs as one promise chain, so no step races the next. The response-schema contract is the exception: it loads lazily after mount.
  - `App.vue` is deliberately almost empty. It renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.
  - `modules.ts` is a generated registry of the domain modules in this build. It contains no module names itself. To add or remove a domain, add or delete a folder under `src/modules/` and run `npm run regenerate`.
- **Types and ambient declarations**
  - `types/index.ts` is a barrel that exposes the generated REST-client and AsyncAPI types through the single import path `@/types`. It owns no types itself. View-only types for one module live in that module's own `types.ts`.
  - `globals.d.ts` declares the identifiers that Vite's `define` option replaces with literals at build time.
  - `vite-env.d.ts` types every `import.meta.env.VITE_*` variable. It turns on strict env typing, so reading an undeclared key is a compile error.
- **Shared UI layer (`ui/`)**
  - `ui/dialog.ts` is a Pinia store that replaces `globalThis.confirm()` with an async, queued, themeable version. Callers push a request and await a boolean. It imports no Vuetify, so it can be tested in jsdom without a component tree.
  - `ui/directives/focusable-scroll.ts` is a directive for Vuetify `v-table`. It makes the inner scrolling wrapper keyboard-accessible by adding `tabindex=0` and, optionally, `role=region` and an accessible name. This addresses the axe rule `scrollable-region-focusable`.
  - `ui/types.ts` holds type-only shared UI types: theme colour typing, the accent type, a detail-row shape and a filter-type helper. They live in their own file so organisms and molecules don't have to import each other.

## How it connects

- **Repository root (`/`)**: build and tooling configuration sits there. The Vite `define` values that `globals.d.ts` declares and the `VITE_*` env variables that `vite-env.d.ts` types come from that build setup. The `npm run regenerate` script that rewrites `modules.ts` is also run from the root.
- **`src/infrastructure/utils/`**: it is a listed dependency of this module. The provided evidence doesn't say which of its utilities `src/` uses, so check the imports in `main.ts` and `App.vue`.
- **`src/modules/`**: `modules.ts` and `main.ts` consume what the domain modules contribute. The modules supply the data, and `main.ts` plugs it into the shared infrastructure.

## Where to start

- `main.ts`: it shows the whole boot sequence and every kind of data a domain module can contribute.
- `modules.ts`: read it next to see how modules are discovered and how little `src/` hard-codes about them.

## Connected modules
```mermaid
flowchart LR
    m_src["src/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src --- m_src_infrastructure_utils
    style m_src stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/App.vue` — Root Vue component of the application. It is deliberately almost empty: it renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.
- `src/globals.d.ts` — Ambient TypeScript declarations for globals that Vite's `define` option replaces with literal values at build time. These identifiers don't exist at runtime, so they are declared here instead of being imported.
- `src/main.ts` — Entry point and composition root of the Vue app. It wires infrastructure (pinia, router, i18n, vuetify, vue-query) to the data contributed by enabled modules (locale dictionaries, locale overrides, session credential, audit flags/targets, event targets, response schemas, slots), then boots the app as one promise chain so no step races the next. The response-schema contract loads lazily after mount instead of joining that chain.
- `src/modules.ts` — The registry of which domain modules this build serves. It contains no module names itself. The list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- `src/types/index.ts` — A barrel file that gathers the app's generated types, from the REST client and the AsyncAPI feed, behind one import path, `@/types`. It owns no types itself. View-only types that belong to a single module (`realtime`, `webhooks`) live in that module's own `types.ts`.
- `src/ui/dialog.ts` — A Pinia store that provides an async, themeable, queued replacement for `globalThis.confirm()`. Callers push a request and await a boolean promise. The store only holds the queue and the promises. It imports no Vuetify and knows nothing about rendering, so it can be tested in jsdom without a component tree.
- `src/ui/directives/focusable-scroll.ts` — Vue directive that makes the horizontally scrolling inner wrapper of a Vuetify `v-table` keyboard-accessible. `v-table` scrolls inside an inner `.v-table__wrapper` div that is neither focusable nor named, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive adds `tabindex=0` and, optionally, `role=region` plus an accessible name to that div.
- `src/ui/types.ts` — Shared UI-layer types used across organisms and molecules. They live in their own module so that neither side of the union has to import the other. The file is type-only: it holds the theme colour typing, the accent type, a detail-row shape, and a filter-type helper.
- `src/vite-env.d.ts` — Ambient TypeScript declarations that type every `import.meta.env.VITE_*` variable the app reads. It turns on strict mode for Vite's env typing, so reading an undeclared `VITE_*` key is a compile error instead of an implicit `any`.

---
[[target-repo_INDEX|← target-repo index]]

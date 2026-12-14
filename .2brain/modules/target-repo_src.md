---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/
files: 9
updated: 2026-12-14T09:36:25.634867+00:00
---

# src/

## Purpose

`src/` is the frontend application's source root. It holds the Vue app's entry point and composition root, the thin root component, the registry of enabled domain modules, shared UI primitives, and the ambient and generated types the rest of the app builds on. Domain features themselves live in folders under `src/modules/`. This directory wires them together rather than implementing them.

## Key parts

- **Boot and composition**
  - `main.ts` sets up pinia, router, i18n, vuetify and vue-query. It feeds them the data that enabled modules contribute: locale dictionaries and overrides, session credential, audit flags and targets, event targets, response schemas and slots. It boots as a single promise chain so no step races the next. The response-schema contract loads lazily after mount.
  - `App.vue` is almost empty. It renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.
- **Module registry**
  - `modules.ts` is a generated list of the domain modules this build serves. It contains no module names itself. Adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- **Shared UI layer (`ui/`)**
  - `dialog.ts` is a Pinia store that replaces `globalThis.confirm()` with an async, queued, themeable version. Callers await a boolean promise. The store holds only the queue and promises, with no Vuetify or rendering code, so it can be tested in jsdom.
  - `directives/focusable-scroll.ts` is a directive that makes a `v-table`'s inner scroll wrapper keyboard-accessible. It adds `tabindex=0` and, optionally, `role=region` and an accessible name.
  - `types.ts` holds type-only shared UI types: theme colour, accent, detail-row shape and a filter-type helper. They live apart so organisms and molecules don't import each other.
- **Types**
  - `types/index.ts` is a barrel exposing the generated REST client and AsyncAPI feed types via `@/types`. It owns no types itself. View-only types stay in their module's own `types.ts`.
  - `globals.d.ts` declares identifiers that Vite's `define` replaces with literals at build time.
  - `vite-env.d.ts` types every `import.meta.env.VITE_*` variable under strict mode, so an undeclared key is a compile error.

## How it connects

- **Repository root:** the `define` globals declared in `globals.d.ts` are replaced at build time by Vite. The `VITE_*` env variables typed in `vite-env.d.ts` are read by the app. `npm run regenerate` produces `modules.ts` and the generated types behind `types/index.ts`.
- **`src/infrastructure/utils/`:** this is a listed dependency of `src/`.
- **`src/modules/`:** `modules.ts` is generated from the folders there. `main.ts` pulls each enabled module's contributions into the shared infrastructure.

## Where to start

- `main.ts`, to see how the app is assembled and what each module can contribute.
- `modules.ts`, together with `App.vue`, to see how modules are enabled and how small the root component is.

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
- `src/types/index.ts` — A barrel file that exposes the app's generated types, both the REST client's and the AsyncAPI feed's, behind a single import path, `@/types`. It owns no types itself. View-only types that belong to one module (`realtime`, `webhooks`) live in that module's own `types.ts`.
- `src/ui/dialog.ts` — A Pinia store that provides an async, themeable, queued replacement for `globalThis.confirm()`. Callers push a request and await a boolean promise. The store only holds the queue and the promises. It imports no Vuetify and knows nothing about rendering, so it can be tested in jsdom without a component tree.
- `src/ui/directives/focusable-scroll.ts` — Vue directive that makes the horizontally scrolling inner wrapper of a Vuetify `v-table` keyboard-accessible. `v-table` scrolls inside an inner `.v-table__wrapper` div that is neither focusable nor named, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive adds `tabindex=0` and, optionally, `role=region` plus an accessible name to that div.
- `src/ui/types.ts` — Shared UI-layer types used across organisms and molecules. They live in their own module so that neither side of the union has to import the other. The file is type-only: it holds the theme colour typing, the accent type, a detail-row shape, and a filter-type helper.
- `src/vite-env.d.ts` — Ambient TypeScript declarations that type every `import.meta.env.VITE_*` variable the app reads. It turns on strict mode for Vite's env typing, so reading an undeclared `VITE_*` key is a compile error instead of an implicit `any`.

---
[[target-repo_INDEX|← target-repo index]]

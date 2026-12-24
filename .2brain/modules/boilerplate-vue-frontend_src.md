---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/
files: 9
updated: 2026-12-24T23:37:32.390759+00:00
---

# src/

## Purpose

`src/` is the frontend application: a Vue app that boots from `main.ts`, which acts as the composition root. It sets up the shared infrastructure (pinia, router, i18n, vuetify, vue-query). It then feeds that infrastructure with what each enabled domain module contributes. A small amount of cross-cutting UI and typing code also lives here.

## Key parts

- **Boot and wiring**
  - `main.ts` wires the infrastructure to the enabled modules' data: locale dictionaries and overrides, session credential, audit flags and targets, event targets, response schemas, and slots. It boots the app as one promise chain so no step races the next. The response-schema contract loads lazily after mount.
  - `App.vue` is almost empty. It renders the current route, an accessible route announcer, and one app-wide composable that syncs the browser's theme colour.
  - `modules.ts` is a generated registry of the domain modules this build serves. It contains no module names itself. To add or remove a domain, add or delete a folder under `src/modules/` and run `npm run regenerate`.
- **Types and ambient declarations**
  - `types/index.ts` is a barrel that re-exports the generated REST client and AsyncAPI types behind `@/types`. It owns no types itself. View-only types stay in each module's own `types.ts`.
  - `globals.d.ts` declares the globals that Vite's `define` replaces at build time.
  - `vite-env.d.ts` types the `import.meta.env.VITE_*` variables and turns on strict env typing, so reading an undeclared key is a compile error.
- **Shared UI layer (`ui/`)**
  - `ui/dialog.ts` is a Pinia store that replaces `globalThis.confirm()`. Callers push a request and await a boolean. It holds only the queue and promises and imports no Vuetify, so it can be tested in jsdom.
  - `ui/directives/focusable-scroll.ts` is a directive that makes a `v-table`'s inner scrolling wrapper keyboard-reachable. It adds `tabindex=0` and, optionally, `role=region` and an accessible name. This addresses the axe rule `scrollable-region-focusable`.
  - `ui/types.ts` holds type-only definitions shared by organisms and molecules: theme colour typing, accent type, a detail-row shape, and a filter-type helper. It is separate so neither side has to import the other.

## How it connects

- **`src/infrastructure/utils/`**: this is the listed dependency. The evidence given doesn't say which files in `src/` import it or what they take from it.
- **Repository root**: `main.ts` and `modules.ts` depend on build setup outside `src/`. `modules.ts` is produced by `npm run regenerate`. `globals.d.ts` and `vite-env.d.ts` describe values supplied by Vite's `define` and env handling. The generated REST and AsyncAPI types re-exported from `types/index.ts` also come from this tooling.
- **`src/modules/`**: the domain modules sit beneath `src/`. `modules.ts` and `main.ts` consume what they contribute.

## Where to start

- `main.ts`: it shows the whole boot order and which pieces each module can contribute.
- `modules.ts`: read it with `main.ts` to see how a domain module becomes part of a build.

## Connected modules
```mermaid
flowchart LR
    m_src["src/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src --- m_src_infrastructure_utils
    style m_src stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/App.vue` — Root Vue component of the application. It is deliberately almost empty: it renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.
- `src/globals.d.ts` — Ambient TypeScript declarations for globals that Vite's `define` option replaces with literal values at build time. These identifiers don't exist at runtime, so they are declared here instead of being imported.
- `src/main.ts` — Entry point and composition root of the Vue app. It wires infrastructure (pinia, router, i18n, vuetify, vue-query) to the data contributed by enabled modules (locale dictionaries, locale overrides, session credential, audit flags/targets, event targets, response schemas, slots), then boots the app as one promise chain so no step races the next. The response-schema contract loads lazily after mount instead of joining that chain.
- `src/modules.ts` — The registry of which domain modules this build serves. It contains no module names itself. The list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- `src/types/index.ts` — A barrel file that gathers the app's generated types, from the REST client and the AsyncAPI feed, behind one import path, `@/types`. It owns no types itself. View-only types that belong to a single module (`realtime`, `webhooks`) live in that module's own `types.ts`.
- `src/ui/dialog.ts` — A Pinia store that provides an async, themeable, queued replacement for `globalThis.confirm()`. Callers push a request and await a boolean promise. The store only holds the queue and the promises. It imports no Vuetify and knows nothing about rendering, so it can be tested in jsdom without a component tree.
- `src/ui/directives/focusable-scroll.ts` — Vue directive that makes the horizontally scrolling inner wrapper of a Vuetify `v-table` keyboard-accessible. `v-table` scrolls inside an inner `.v-table__wrapper` div that is neither focusable nor named, so keyboard users can't scroll it (axe rule `scrollable-region-focusable`). The directive adds `tabindex=0` and, optionally, `role=region` plus an accessible name to that div.
- `src/ui/types.ts` — Shared UI-layer types used across organisms and molecules. They live in their own module so that neither side of the union has to import the other. The file is type-only: it holds the theme colour typing, the accent type, a detail-row shape, and a filter-type helper.
- `src/vite-env.d.ts` — Ambient TypeScript declarations that give every `import.meta.env.VITE_*` variable the app reads a type. It also turns on Vite's strict env typing, so reading an undeclared `VITE_*` key is a compile error instead of an implicit `any`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

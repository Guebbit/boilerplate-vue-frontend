---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/
files: 5
updated: 2026-12-29T05:18:06.925228+00:00
---

# src/

## Purpose

`src/` is the application shell of this Vue app. It holds the entry point and composition root, the root component, the registry of domain modules the build serves, and the ambient type declarations for build-time globals and `VITE_*` env variables. Domain logic lives in `src/modules/` and shared infrastructure lives below it. This layer only wires them together.

## Key parts

- **`main.ts`**: The entry point. It sets up pinia, router, i18n, vuetify and vue-query. It feeds them the data that enabled modules contribute: locale dictionaries, response schemas, the session credential, audit targets and flags, event targets, and slots. It then boots the app as a single promise chain so no step races the next. Infrastructure is the bottom tier and may not import `@/modules`, so this file passes module data down to it.
- **`modules.ts`**: The registry of which domain modules this build serves. The file contains no module names itself, because the list is generated. To add or remove a domain, add or delete a folder under `src/modules/` and run `npm run regenerate`.
- **`App.vue`**: The root component, kept almost empty. It renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.
- **`globals.d.ts`**: Declares globals that Vite's `define` option replaces with literal values at build time. They don't exist at runtime, so they are declared here rather than imported.
- **`vite-env.d.ts`**: Types every `import.meta.env.VITE_*` variable the app reads. It also turns on strict env typing, so reading an undeclared `VITE_*` key is a compile error.

## How it connects

- The only dependency-graph link listed for this module is `src/infrastructure/utils/`.
- Beyond that, `main.ts` configures infrastructure (pinia, router, i18n, vuetify, vue-query) with data from enabled modules. This is the one place where the two meet, since infrastructure may not import `@/modules`.
- `modules.ts` is the bridge to `src/modules/`. It is generated from the folders found there.

## Where to start

- **`main.ts`**: It shows how the app is assembled and what each module contributes.
- **`modules.ts`**: Read it next to see how modules are registered, and read the `npm run regenerate` note before adding or removing one.

## Connected modules
```mermaid
flowchart LR
    m_src["src/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src --- m_src_infrastructure_utils
    style m_src stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/App.vue` — Root Vue component of the application. It is deliberately almost empty: it renders the current route and an accessible route announcer, and applies one app-wide composable that syncs the browser's theme colour.
- `src/globals.d.ts` — Ambient TypeScript declarations for globals that Vite's `define` option replaces with literal values at build time. These identifiers don't exist at runtime, so they are declared here instead of being imported.
- `src/main.ts` — The application entry point and composition root. It wires infrastructure (pinia, router, i18n, vuetify, vue-query) to the data that enabled modules contribute (locale dictionaries, response schemas, session credential, audit targets and flags, event targets, slots). It then boots the app as a single promise chain so no step races the next. Infrastructure is the bottom tier and may not import `@/modules`, so this file hands module data down to it.
- `src/modules.ts` — The registry of which domain modules this build serves. It contains no module names itself. The list is generated, so adding or removing a domain means adding or deleting a folder under `src/modules/` and running `npm run regenerate`.
- `src/vite-env.d.ts` — Ambient TypeScript declarations that give every `import.meta.env.VITE_*` variable the app reads a type. It also turns on Vite's strict env typing, so reading an undeclared `VITE_*` key is a compile error instead of an implicit `any`.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

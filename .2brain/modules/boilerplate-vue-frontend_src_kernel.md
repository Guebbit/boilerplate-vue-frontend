---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/kernel/
files: 9
updated: 2026-12-29T06:23:32.711945+00:00
---

# src/kernel/

## Purpose

`src/kernel/` is the small, module-system-generic layer that lets feature modules cooperate without importing each other. It defines what a module is (the registry contract) and supplies shared mechanisms for extension points, route lookups, route access, and links to sibling routes. Modules may import the kernel but not `src/app`, so cross-module wiring lives here.

## Key parts

- **Module contract**
  - `registry.ts` defines `AppModule`. A module is declared as one typed object listing its routes, navigation entries, audit and event link targets, tour steps, and development-panel blocks.
  - The enabled modules are listed explicitly in the generated `src/modules.ts`. Nothing is discovered from the filesystem, which keeps the build statically typed and tree-shakeable.
- **Extension points**
  - `slots.ts` implements slots. An owner module calls `useSlot(name)` and renders what arrives. Other modules contribute components through their manifest's `slots` field. The dependency runs contributor → owner.
- **Routing and access**
  - `route-access.ts` holds the single rule for whether a visitor may enter a route. The router guard, navigation, History link, and the api-keys and personal-tokens audit links all use it, so they can't disagree.
  - `route-link.ts` builds a route location to a sibling module's route by name. It guards with `router.hasRoute`, so a route missing from the build doesn't throw.
  - `history-link.ts` produces the link for the staff record "History" button (`/audit?target=<id>`). It returns a link only when the audit route exists and the visitor may access it.
- **Boot-time registries.** These are filled once at boot from the enabled modules, so the readers don't import the modules that raise or own the data.
  - `audit-flags.ts` holds the audit flags the audit log can filter and badge by. A build without those modules has no flag filter.
  - `record-routes.ts` maps audit target types, webhook event families, and event names to the route that shows the record.
- **Inbox and badges**
  - `inbox-notices.ts` is a reactive reader over the bell's notices. It reads rows stored with `source: 'inbox'`, so a sibling such as a counter can follow the inbox without importing the module that fills it.
  - `use-badge-refresh.ts` is a composable that decides when a navigation badge re-reads its count. Triggers are route change, tab visibility, viewer change, and staff notices, never a timer. A failed read keeps the last count and notifies once per outage.

## How it connects

- **`src/app/`**: The app shell consumes the registry and installs the enabled modules' targets and flags at boot. The kernel does not import `src/app`, and `route-link.ts` lives here because it knows nothing about the app's own routes. Module-boundary rules in `eslint.config.ts` enforce this direction.
- **`src/modules/observability/`**: The audit log and webhook delivery log read `audit-flags.ts` and `record-routes.ts`. They name flags and records without importing the modules that own them.
- **`src/modules/locales/`** and **`src/infrastructure/utils/`**: They appear as graph neighbours, and the supplied evidence doesn't say how they connect.
- **`scripts/audit/`**: It also appears as a neighbour. The supplied evidence doesn't describe the relationship, and `src/modules.ts` is the only generated file mentioned.
- **`src/`**: `src/modules.ts` lists the enabled modules the registry types describe.

## Where to start

- `registry.ts`: it defines `AppModule`, the contract every other kernel file serves, and explains why modules are listed explicitly.
- `slots.ts`: it is the clearest example of the kernel's core idea of inverting dependencies so owners never import contributors.

## Connected modules
```mermaid
flowchart LR
    m_src_kernel["src/kernel/"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_src["src/<br/>19 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_locales["src/modules/locales/<br/>21 files"]
    m_src_modules_observability["src/modules/observability/<br/>20 files"]
    m_src_kernel --- m_scripts_audit
    m_src_kernel --- m_src
    m_src_kernel --- m_src_app
    m_src_kernel --- m_src_infrastructure_utils
    m_src_kernel --- m_src_modules_locales
    m_src_kernel --- m_src_modules_observability
    style m_src_kernel stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_src|src/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_locales|src/modules/locales/]] · [[boilerplate-vue-frontend_src_modules_observability|src/modules/observability/]]

## Files
- `src/kernel/audit-flags.ts` — Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot through a registration call. This lets the audit log avoid importing the modules that raise the flags. A build without those modules simply has no flag filter, and the observability code names no flags.
- `src/kernel/history-link.ts` — Provides the link for the "History" button on a staff record page. That link points to the audit log filtered on the record (`GET /audit?target=<id>`). The link is only produced when the audit route exists in the build and the current visitor is allowed to access it. Otherwise the button stays hidden.
- `src/kernel/inbox-notices.ts` — Exposes a small reactive reader over the bell's notices. The inbox-filling module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads those rows back so a sibling, such as a counter, can follow the inbox without importing the module that fills it.
- `src/kernel/record-routes.ts` — Holds the route-name lookups that tell staff which page shows a record, for two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). The enabled modules' targets are installed once at boot. That keeps the kernel from importing `@/modules`, and keeps those readers from importing the modules that own the records.
- `src/kernel/registry.ts` — Defines the module registry's type contract. A module is declared as one typed object (`AppModule`) listing everything the application should do on its behalf: routes, navigation entries, audit and event link targets, tour steps, and development-panel blocks. The enabled modules are listed explicitly in `src/modules.ts`, which is generated from the folders. The registry deliberately does not discover modules from the filesystem. The explicit list keeps the build statically typed and tree-shakeable, and it makes enabling or disabling a domain a one-line edit. It mirrors the backend registry's field names (`name`, `routes`), but routes are vue-router records and there is no `basePath`.
- `src/kernel/route-access.ts` — Defines the single rule for whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the navigation, the History link, and the audit links of the api-keys and personal-tokens revoke questions. Keeping one expression means none of them can disagree. Before, there were two separate lists, and a link could be visible but bounce the user, or a page could be reachable with no link to it.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a *sibling* module's route by name, but only when that route exists in the current build. A module reaching a sibling's route is a dependency `dependsOn` cannot see, so `router.hasRoute` guards against `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows nothing about this app's own routes, and modules may import kernel but not `src/app` (module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism (slots). A module *owns* a slot, meaning a place in one of its views. Other modules *contribute* components to it through their manifest's `slots` field. The owner calls `useSlot(name)` and renders whatever arrives, so it never imports its contributors. The dependency runs contributor → owner. For example, a product page can offer "add to cart" without `products` knowing the cart exists.
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff navigation badge should re-read its count. It is written once and shared by every badge that has its own read. Triggers are user movement (route change, tab visibility, viewer change, staff notices), never a timer. A failed read keeps the last count and notifies the person once per outage.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

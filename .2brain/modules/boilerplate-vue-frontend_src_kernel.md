---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/kernel/
files: 9
updated: 2026-12-29T05:19:05.490492+00:00
---

# src/kernel/

## Purpose

`src/kernel/` is the frontend's module system. It defines what a feature module must declare (routes, nav entries, tour steps, slots, audit and event link targets) and turns the explicit module list in `src/modules.ts` into a running application. It also holds the small shared pieces that other code needs but can't get by importing a module directly. Modules may import the kernel, and the kernel may not import `@/modules`.

## Key parts

- **Module contract**
  - `registry.ts` defines `AppModule` and the supporting types. Modules are listed explicitly in `src/modules.ts` and not discovered from the filesystem, so the list stays statically typed and tree-shakeable. It mirrors the backend registry's idea and field names (`name`, `routes`).
- **Extension points**
  - `slots.ts`: a module owns a slot, and other modules contribute components to it through their manifest's `slots` field. The owner calls `useSlot(name)` and renders what arrives. The dependency runs from contributor to owner.
- **Boot-time installed lookups**, which let kernel-side readers use module data without importing modules:
  - `audit-flags.ts` holds the audit flags the audit log filters and badges by. A build without the modules that raise flags has no flag filter.
  - `record-routes.ts` maps audit targets (by target type) and webhook delivery events (by event family or name) to the staff page that shows the record.
- **Route access and linking**
  - `route-access.ts` is the single rule for whether a visitor may enter a route. The router guard, the nav, the History link and the api-keys revoke question's audit link all use it.
  - `route-link.ts` builds a location to a sibling module's route only if `router.hasRoute` says it exists in this build. This avoids a dependency that `dependsOn` can't see, and avoids `vue-router`'s throw on an unresolved name.
  - `history-link.ts` is a composable that builds the "History" button target (`/audit?target=<id>`). It appears only if the build ships the audit route and the visitor may open it.
- **Nav and inbox helpers**
  - `use-badge-refresh.ts` decides when a staff nav badge re-reads its count. The triggers are route change, tab visibility, viewer change and staff notices. There is no timer.
  - `inbox-notices.ts` is a read-only view of the notification inbox. It reads the `source: 'inbox'` stamp, `code` and `readAt` from toolkit messages, so counters like the bell don't depend on the inbox module.

## How it connects

The dependency graph lists `src/app/`, `src/i18n/`, `src/infrastructure/utils/`, `scripts/audit/` and `scripts/ci/`. The provided material describes only one of these relationships, and I haven't inferred the rest.

- **`src/app/`**: modules may import the kernel but never `src/app`, per the boundary rules in `eslint.config.ts`. That is why `route-link.ts` lives here. It knows only the module system's `hasRoute` contract, not this app's routes.
- **`scripts/audit/` and `scripts/ci/`**: the module-boundary rules are enforced by lint and tooling, which likely explains these links. That is an inference.

## Where to start

- `registry.ts`: it defines `AppModule`, which shows what a module can contribute and how the app is assembled.
- `slots.ts`: read it next for the contributor-to-owner pattern, which explains why modules can stay decoupled from each other.

## Connected modules
```mermaid
flowchart LR
    m_src_kernel["src/kernel/"]
    m_scripts_audit["scripts/audit/<br/>37 files"]
    m_scripts_ci["scripts/ci/<br/>4 files"]
    m_src_app["src/app/<br/>32 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>22 files"]
    m_src_kernel --- m_scripts_audit
    m_src_kernel --- m_scripts_ci
    m_src_kernel --- m_src_app
    m_src_kernel --- m_src_i18n
    m_src_kernel --- m_src_infrastructure_utils
    style m_src_kernel stroke-width:3px
```

[[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_ci|scripts/ci/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_i18n|src/i18n/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/kernel/audit-flags.ts` — Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot rather than imported, because the audit log may not import the modules that raise the flags. A build without those modules therefore has no flag filter, and the observability code never names a specific flag.
- `src/kernel/history-link.ts` — Provides the composable that builds the target of a staff record page's "History" button: the audit log filtered to that record (`GET /audit?target=<id>`). The link is shown only when the build actually ships the audit route and the current visitor is permitted to open it.
- `src/kernel/inbox-notices.ts` — Provides a read-only view of the notification inbox for code that must not import the module that fills it. The inbox module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads that stamp plus the row's `code` and `readAt`, so a counter (such as the bell) can follow the inbox without depending on the filling module.
- `src/kernel/record-routes.ts` — Maps records named by two kernel-side readers to the staff page that displays them: the audit log (by target type) and the webhook delivery log (by event family or event name). Enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel may not import `@/modules`, and those readers may not import the modules that own the records.
- `src/kernel/registry.ts` — Defines the typed contract for a frontend module (`AppModule`) and the supporting types a module uses to declare what it contributes to the application: routes, navigation entries, tour steps, audit and event link targets, and development-panel content. `src/modules.ts` lists the enabled modules explicitly, and this file turns that list into a running application. Modules are not discovered from the filesystem, so the list stays statically typed and tree-shakeable. The design mirrors the backend registry in its idea and in field names such as `name` and `routes`.
- `src/kernel/route-access.ts` — Defines the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Keeping one expression means they cannot disagree.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a sibling module's route only when that route actually exists in the current build. A module reaching a sibling's route by name creates a dependency that `dependsOn` cannot see, so these helpers use `router.hasRoute` to avoid `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes, and modules may import kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the kernel's extension-point mechanism. A module *owns* a slot (a place in one of its views) and other modules *contribute* components to it through their manifest's `slots` field. The owner reads `useSlot(name)` and renders whatever arrived, so it never imports its contributors. The dependency runs contributor → owner. For example, the product page can offer "add to cart" without `products` knowing the cart exists.
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff nav badge should re-read its count. It is written once and shared by every badge that has its own read. It re-reads on person-driven triggers only (route change, tab visibility, viewer change, staff notices). There is no timer.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/kernel/
files: 9
updated: 2026-12-19T04:54:11.576402+00:00
---

# src/kernel/

## Purpose

`src/kernel/` is the frontend's module-system core. It defines how domain modules plug into the application (the registry and slots). It also holds the small cross-cutting rules and helpers that must not depend on any specific module. Because the kernel may not import `@/modules`, anything that needs to know about module-owned things, such as audit flags or record pages, gets that data installed at boot instead of importing it.

## Key parts

- **Module registry** (`registry.ts`): defines the typed `AppModule` manifest. Each module declares what it needs the app to do for it in one object, and `src/modules.ts` lists the enabled modules explicitly. The registry turns that list into a running application. It mirrors the backend registry's concepts (`name`, `routes`) but uses vue-router records, so there is no `basePath`.
- **Slots** (`slots.ts`): the extension-point mechanism. A module owns a slot, other modules contribute components via their manifest's `slots` field, and the owner renders them with `useSlot(name)`. Dependencies therefore run from contributor to owner.
- **Boot-installed registries** (`audit-flags.ts`, `record-routes.ts`): hold data supplied by the enabled modules.
  - `audit-flags.ts` holds the audit flags used to filter and badge the audit log. A build without the modules that raise them has no flag filter.
  - `record-routes.ts` maps audit target types and webhook event families or names to the staff page that shows the record.
- **Access and linking** (`route-access.ts`, `route-link.ts`, `history-link.ts`):
  - `route-access.ts` holds the one rule deciding whether a visitor may enter a route. The router guard, the navigation, the History link and the api-keys revoke question's audit link all use it.
  - `route-link.ts` builds route locations to sibling modules' routes only when `router.hasRoute` says the route exists in the current build.
  - `history-link.ts` builds the "History" button target, `GET /audit?target=<id>`. It is shown only when the audit route is shipped and the visitor may open it.
- **Badges and inbox** (`use-badge-refresh.ts`, `inbox-notices.ts`):
  - `use-badge-refresh.ts` is a shared composable that decides when a staff nav badge re-reads its count. It reacts to route change, tab visibility, viewer change and staff notices. There is no timer.
  - `inbox-notices.ts` is a read-only view of the notification inbox. It reads the `source: 'inbox'` stamp, `code` and `readAt` from toolkit message `meta`, so counters like the bell don't import the module that fills the inbox.

## How it connects

- **`src/app/`**: modules may import the kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`). That is why `route-link.ts` lives in the kernel. It knows only the module system's `hasRoute` contract, not this app's routes.
- **`src/modules`**: the kernel does not import it. The enabled modules are listed in `src/modules.ts`, and `registry.ts` turns that list into the running application. Their `auditFlags`, `auditTargets` and `eventTargets` are installed once at boot.
- **Root, `scripts/`, `scripts/audit/`, `src/i18n/`, `src/infrastructure/utils/`**: these appear as dependency-graph neighbours. The supplied file descriptions don't say what the kernel uses from them, so this page does not describe those relationships.

## Where to start

- `registry.ts`: the `AppModule` manifest shape and how enabled modules become the application. Everything else in the kernel serves that model.
- `slots.ts`: the shortest illustration of the "owner never imports contributors" rule that the rest of the kernel follows.

## Connected modules
```mermaid
flowchart LR
    m_src_kernel["src/kernel/"]
    m_scripts["scripts/<br/>17 files"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_kernel --- m_scripts
    m_src_kernel --- m_scripts_audit
    m_src_kernel --- m_src_app
    m_src_kernel --- m_src_i18n
    m_src_kernel --- m_src_infrastructure_utils
    style m_src_kernel stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts|scripts/]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_i18n|src/i18n/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/kernel/audit-flags.ts` — Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot rather than imported, because the audit log may not import the modules that raise the flags. A build without those modules therefore has no flag filter, and the observability code never names a specific flag.
- `src/kernel/history-link.ts` — Provides the composable that builds the target of a staff record page's "History" button: the audit log filtered to that record (`GET /audit?target=<id>`). The link is shown only when the build actually ships the audit route and the current visitor is permitted to open it.
- `src/kernel/inbox-notices.ts` — Provides a read-only view of the notification inbox for code that must not import the module that fills it. The inbox module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads that stamp plus the row's `code` and `readAt`, so a counter (such as the bell) can follow the inbox without depending on the filling module.
- `src/kernel/record-routes.ts` — Maps records named by two kernel-side readers to the staff page that displays them: the audit log (by target type) and the webhook delivery log (by event family or event name). Enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel may not import `@/modules`, and those readers may not import the modules that own the records.
- `src/kernel/registry.ts` — Defines the typed module registry for the frontend. Each domain module declares everything it needs the application to do for it in one typed object (`AppModule`). `src/modules.ts` lists the enabled modules, and this file turns that list into a running application. Modules are listed explicitly, not discovered from the filesystem. That keeps the build statically typed and tree-shakeable, and enabling or disabling a domain is a one-line edit. It mirrors the backend registry in concept and field names (`name`, `routes`), but uses vue-router records, so there is no `basePath`.
- `src/kernel/route-access.ts` — Defines the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers need the same answer: the router guard, the navigation, the History link, and the api-keys revoke question's audit link. A single expression keeps them from disagreeing.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a sibling module's route only when that route actually exists in the current build. A module reaching a sibling's route by name creates a dependency that `dependsOn` cannot see, so these helpers use `router.hasRoute` to avoid `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes, and modules may import kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism ("slots") for the module system. A module *owns* a slot (a place in one of its views), and other modules *contribute* components to it via their manifest's `slots` field. The owner renders whatever arrives through `useSlot(name)` and never imports its contributors, so dependencies run contributor → owner (e.g. a product page can offer "add to cart" without `products` knowing about the cart).
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff nav badge should re-read its count. It is written once and shared by every badge that has its own read. It re-reads on person-driven triggers only (route change, tab visibility, viewer change, staff notices). There is no timer.

---
[[target-repo_INDEX|← target-repo index]]

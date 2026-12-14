---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/kernel/
files: 9
updated: 2026-12-14T09:37:25.339464+00:00
---

# src/kernel/

## Purpose

`src/kernel/` is the generic core of the module system. It defines the contract that application modules implement (`AppModule`), plus the shared mechanisms (slots, route access, route links, badge refresh) that let modules and cross-cutting readers such as the audit log, webhook delivery log and notification counters cooperate. It does so without importing `@/modules` or each other, and it knows nothing about this app's specific routes or modules. Enabled modules install their contributions here once at boot, so a build without a given module simply has nothing registered.

## Key parts

- **Module contract**: `registry.ts` defines `AppModule` and the types a module uses to declare routes, navigation, tours, audit and event link targets, and development-panel content. It turns the enabled-module list in `src/modules.ts` into a running application. Modules are listed explicitly rather than discovered from the filesystem, which keeps the build statically typed and tree-shakeable.
- **Extension points**: `slots.ts` lets a module own a slot and other modules contribute components to it through their manifest's `slots` field. The owner reads them with `useSlot(name)` and never imports its contributors, so dependencies run contributor → owner.
- **Boot-installed registries**: `audit-flags.ts` holds the audit flags the audit log can filter and badge by. `record-routes.ts` maps records to the staff page that shows them, by audit target type or by webhook event family or name. Both are filled from the enabled modules' `auditFlags`, `auditTargets` and `eventTargets`, so the readers never name a specific module or flag.
- **Routing helpers**:
  - `route-access.ts` is the single rule for whether a visitor may enter a route. The router guard, the navigation, the History link and the api-keys revoke question's audit link all share it so they cannot disagree.
  - `route-link.ts` builds a route location to a sibling module's route only if `router.hasRoute` says it exists in this build. This avoids `vue-router` throwing on an unresolved name, and avoids a dependency that `dependsOn` cannot see.
  - `history-link.ts` builds the staff record page's "History" button target (`GET /audit?target=<id>`). It is shown only if the build ships the audit route and the visitor may open it.
- **Read-only views and refresh**:
  - `inbox-notices.ts` reads the notification inbox, from the `source: 'inbox'` stamp plus `code` and `readAt` on persistent toolkit messages' `meta`, so a counter such as the bell can follow it without importing the module that fills it.
  - `use-badge-refresh.ts` is a composable that decides when a staff nav badge re-reads its count. It reacts to route change, tab visibility, viewer change and staff notices. There is no timer.

## How it connects

- **Boundary rule**: per the module-boundary rules in `eslint.config.ts`, modules may import the kernel but never `src/app`. The kernel may not import `@/modules`. That is why `route-link.ts` lives here and not in `src/app`, and why modules push their data into the kernel at boot instead of the kernel pulling it.
- **`src/app/`**: the application shell consumes these registries and rules, for example the router guard and navigation using the route-access rule. The kernel itself knows only the module system's `hasRoute` contract, not the app's routes.
- **Repository root**: `src/modules.ts`, the generated enabled-module list that `registry.ts` turns into a running application. The root also holds `eslint.config.ts`, which enforces the boundaries above.
- **`scripts/audit/`, `src/i18n/`, `src/infrastructure/utils/`**: these appear as graph neighbours of the kernel. The evidence here does not say how they are used, so check the imports before relying on a particular relationship.

## Where to start

- `src/kernel/registry.ts`: the `AppModule` contract and its doc comment explain what modules can contribute and how the enabled-module list becomes the running app.
- `src/kernel/slots.ts`: the shortest example of the kernel's core idea, in which an owner exposes a point, contributors plug in, and dependencies run one way.

## Connected modules
```mermaid
flowchart LR
    m_src_kernel["src/kernel/"]
    m_scripts_audit["scripts/audit/<br/>40 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_kernel --- m_scripts_audit
    m_src_kernel --- m_src_app
    m_src_kernel --- m_src_i18n
    m_src_kernel --- m_src_infrastructure_utils
    style m_src_kernel stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_audit|scripts/audit/]] · [[target-repo_src_app|src/app/]] · [[target-repo_src_i18n|src/i18n/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/kernel/audit-flags.ts` — Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot rather than imported, because the audit log may not import the modules that raise the flags. A build without those modules therefore has no flag filter, and the observability code never names a specific flag.
- `src/kernel/history-link.ts` — Provides the composable that builds the target of a staff record page's "History" button: the audit log filtered to that record (`GET /audit?target=<id>`). The link is shown only when the build actually ships the audit route and the current visitor is permitted to open it.
- `src/kernel/inbox-notices.ts` — Provides a read-only view of the notification inbox for code that must not import the module that fills it. The inbox module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads that stamp plus the row's `code` and `readAt`, so a counter (such as the bell) can follow the inbox without depending on the filling module.
- `src/kernel/record-routes.ts` — Holds the mapping from records to the staff page that shows them, for the two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). Enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel may not import `@/modules`, and those readers may not import the modules that own the records.
- `src/kernel/registry.ts` — Defines the typed contract for application modules (`AppModule`) and the supporting types a module uses to declare what it contributes: routes, navigation, tours, audit and event link targets, and development-panel content. The doc comment says the registry turns the enabled-module list in `src/modules.ts` (generated from the folders) into a running application. Modules are listed explicitly rather than discovered from the filesystem, which keeps the build statically typed and tree-shakeable.
- `src/kernel/route-access.ts` — Defines the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers need the same answer: the router guard, the navigation, the History link, and the api-keys revoke question's audit link. A single expression keeps them from disagreeing.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a sibling module's route only when that route actually exists in the current build. A module reaching a sibling's route by name creates a dependency that `dependsOn` cannot see, so these helpers use `router.hasRoute` to avoid `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes, and modules may import kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism ("slots") for the module system. A module *owns* a slot (a place in one of its views), and other modules *contribute* components to it via their manifest's `slots` field. The owner renders whatever arrives through `useSlot(name)` and never imports its contributors, so dependencies run contributor → owner (e.g. a product page can offer "add to cart" without `products` knowing about the cart).
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff nav badge should re-read its count. It is written once and shared by every badge that has its own read. It re-reads on person-driven triggers only (route change, tab visibility, viewer change, staff notices). There is no timer.

---
[[target-repo_INDEX|← target-repo index]]

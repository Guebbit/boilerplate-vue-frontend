---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/kernel/
files: 9
updated: 2026-12-15T05:46:46.128850+00:00
---

# src/kernel/

## Purpose

`src/kernel/` is the module-system core of the app. It defines the contract that feature modules implement (`AppModule`) and the generic mechanisms they use to cooperate without importing each other: slots, route lookups, access checks, and install-at-boot registries. Modules may import the kernel, but the kernel can't import `@/modules`, and neither can the observability code (audit log, webhook log, bell) that reads from it. The kernel exists to hold the shared pieces that make this one-way dependency work.

## Key parts

- **Module contract**
  - `registry.ts` defines `AppModule` and the types a module uses to declare routes, navigation, tours, audit and event link targets, and development-panel content.
  - It turns the explicit enabled-module list in `src/modules.ts` into a running app. The list is explicit so the build stays statically typed and tree-shakeable.
- **Extension points**
  - `slots.ts` lets a module own a slot and others contribute components to it through their manifest's `slots` field. The owner renders them with `useSlot(name)`, so dependencies run contributor → owner.
- **Boot-installed registries**
  - `audit-flags.ts` holds the audit flags the audit log can filter and badge by.
  - `record-routes.ts` maps records to their staff page, by audit target type or by webhook event family or name.
  - Enabled modules' `auditFlags`, `auditTargets` and `eventTargets` are installed once at boot. A build without those modules simply has no flag filter or links.
- **Routing and access**
  - `route-access.ts` is the single rule for whether a visitor may enter a route. The router guard, navigation, History link and api-keys revoke audit link all use it, so they can't disagree.
  - `route-link.ts` builds a route location to a sibling module's route only if `router.hasRoute` says it exists in this build. This avoids `vue-router`'s throw on an unresolved name and avoids a dependency `dependsOn` can't see.
  - `history-link.ts` is a composable that builds the "History" button target (`/audit?target=<id>`). It appears only when the audit route is shipped and the visitor may open it.
- **Staff UI support**
  - `inbox-notices.ts` is a read-only view of the notification inbox. It reads the `source: 'inbox'` stamp, `code` and `readAt` from toolkit message `meta`, so the bell can follow the inbox without importing the module that fills it.
  - `use-badge-refresh.ts` decides when a staff nav badge re-reads its count. It reacts to route change, tab visibility, viewer change and staff notices. It has no timer.

## How it connects

The dependency graph links the kernel to `src/app/`, `src/i18n/`, `src/infrastructure/utils/`, `scripts/audit/` and the repository root. The files given here show only some of the reasons:

- **`src/app/`**: `route-link.ts` lives in the kernel and not in `src/app` because it knows only the module system's `hasRoute` contract. Modules may import the kernel but never `src/app` (the module-boundary rules in `eslint.config.ts`). The router guard is one of the callers of `route-access.ts`.
- **`src/modules.ts` and feature modules**: the kernel receives the enabled modules' contributions (flags and link targets) at boot. It doesn't import them.
- **Other links** (`src/i18n/`, `src/infrastructure/utils/`, `scripts/audit/`, repo root): the file descriptions don't show how these relate, so none are described here.

## Where to start

- `registry.ts`: defines `AppModule` and what a module can contribute, so it frames everything else here.
- `slots.ts` and `route-access.ts`: they show the two main patterns, contributor → owner extension and one shared decision instead of duplicated checks.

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
- `src/kernel/record-routes.ts` — Maps records to the staff page that displays them, for two readers that name records they don't own: the audit log (by target type) and the webhook delivery log (by event family or event name). The enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel can't import `@/modules`, and those readers can't import the modules that own the records.
- `src/kernel/registry.ts` — Defines the typed contract for application modules (`AppModule`) and the supporting types a module uses to declare what it contributes: routes, navigation, tours, audit and event link targets, and development-panel content. The doc comment says the registry turns the enabled-module list in `src/modules.ts` (generated from the folders) into a running application. Modules are listed explicitly rather than discovered from the filesystem, which keeps the build statically typed and tree-shakeable.
- `src/kernel/route-access.ts` — Defines the single access rule that decides whether a visitor may enter a route. It lives in the kernel because four callers need the same answer: the router guard, the navigation, the History link, and the api-keys revoke question's audit link. A single expression keeps them from disagreeing.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a sibling module's route only when that route actually exists in the current build. A module reaching a sibling's route by name creates a dependency that `dependsOn` cannot see, so these helpers use `router.hasRoute` to avoid `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes, and modules may import kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism ("slots") for the module system. A module *owns* a slot (a place in one of its views), and other modules *contribute* components to it via their manifest's `slots` field. The owner renders whatever arrives through `useSlot(name)` and never imports its contributors, so dependencies run contributor → owner (e.g. a product page can offer "add to cart" without `products` knowing about the cart).
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff nav badge should re-read its count. It is written once and shared by every badge that has its own read. It re-reads on person-driven triggers only (route change, tab visibility, viewer change, staff notices). There is no timer.

---
[[target-repo_INDEX|← target-repo index]]

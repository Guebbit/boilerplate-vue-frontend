---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/kernel/
files: 9
updated: 2026-12-24T23:38:21.402303+00:00
---

# src/kernel/

## Purpose

`src/kernel/` is the frontend's module-system core. It defines how domain modules plug into the application: the typed registry, the slot (extension-point) mechanism, route-access rules, and route-link helpers. It also holds small read-only seams that let observability and navigation code work without importing the modules that own the data. The kernel may not import `@/modules`, and modules may import the kernel but never `src/app`. The kernel is what keeps those dependency directions intact.

## Key parts

- **Module registry** (`registry.ts`): defines the typed `AppModule` manifest (`name`, `routes`, and so on). It turns the explicit list in `src/modules.ts` into a running application. Modules are listed by hand rather than discovered from the filesystem, which keeps the build statically typed and tree-shakeable. It mirrors the backend registry in concept, but uses vue-router records and has no `basePath`.
- **Slots** (`slots.ts`): a module owns a slot and renders whatever arrives through `useSlot(name)`. Other modules contribute components through their manifest's `slots` field. Dependencies therefore run from contributor to owner.
- **Routing helpers**:
  - `route-access.ts` holds the single rule for whether a visitor may enter a route and whether its link is shown. The router guard, the nav, the History link, and the api-keys audit link all use it, so they cannot disagree.
  - `route-link.ts` builds a location to a sibling module's route only if `router.hasRoute` says it exists in this build.
  - `history-link.ts` builds the "History" button target (`/audit?target=<id>`). It shows the link only when the build ships the audit route and the visitor may open it.
- **Boot-installed lookups** (`audit-flags.ts`, `record-routes.ts`): enabled modules' `auditFlags`, `auditTargets` and `eventTargets` are installed once at boot. Audit-log filtering and badging, and record-to-staff-page mapping for the audit log and webhook delivery log, then work without naming any module. A build without those modules simply has no flag filter.
- **Badge and inbox seams** (`use-badge-refresh.ts`, `inbox-notices.ts`):
  - `use-badge-refresh.ts` is a shared composable that decides when a staff nav badge re-reads its count. It reacts only to route change, tab visibility, viewer change and staff notices, and has no timer.
  - `inbox-notices.ts` gives a read-only view of the notification inbox. It reads the `source: 'inbox'` stamp, `code` and `readAt` from toolkit message `meta`, so a counter such as the bell can follow the inbox without importing the module that fills it.

## How it connects

- **`src/app/`**: the kernel must stay free of app-specific knowledge. `route-link.ts` lives here instead of `src/app` because it knows only the `hasRoute` contract, and module-boundary rules in `eslint.config.ts` stop modules importing `src/app`. The app wires the registry together at boot.
- **Repository root**: `src/modules.ts` supplies the enabled-module list, and `eslint.config.ts` enforces the import boundaries.
- **Other listed neighbours** (`src/i18n/`, `src/infrastructure/utils/`, `docs/understand/`, `scripts/audit/`, `scripts/ci/`): the dependency graph links the kernel to these. The provided material does not describe what the relationships are.

## Where to start

- `registry.ts`: it defines `AppModule`, the manifest every other part of the kernel serves.
- `slots.ts`: it shows the contributor-to-owner dependency pattern. `route-access.ts` is a short next read for how routes are gated.

## Connected modules
```mermaid
flowchart LR
    m_src_kernel["src/kernel/"]
    m_docs_understand["docs/understand/<br/>31 files"]
    m_scripts_audit["scripts/audit/<br/>36 files"]
    m_scripts_ci["scripts/ci/<br/>4 files"]
    m_src_app["src/app/<br/>31 files"]
    m_src_i18n["src/i18n/<br/>5 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_kernel --- m_docs_understand
    m_src_kernel --- m_scripts_audit
    m_src_kernel --- m_scripts_ci
    m_src_kernel --- m_src_app
    m_src_kernel --- m_src_i18n
    m_src_kernel --- m_src_infrastructure_utils
    style m_src_kernel stroke-width:3px
```

[[boilerplate-vue-frontend_ROOT|/ (repository root)]] · [[boilerplate-vue-frontend_docs_understand|docs/understand/]] · [[boilerplate-vue-frontend_scripts_audit|scripts/audit/]] · [[boilerplate-vue-frontend_scripts_ci|scripts/ci/]] · [[boilerplate-vue-frontend_src_app|src/app/]] · [[boilerplate-vue-frontend_src_i18n|src/i18n/]] · [[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]]

## Files
- `src/kernel/audit-flags.ts` — Holds the set of audit flags that the audit log can filter and badge by. The enabled modules' `auditFlags` are installed once at boot rather than imported, because the audit log may not import the modules that raise the flags. A build without those modules therefore has no flag filter, and the observability code never names a specific flag.
- `src/kernel/history-link.ts` — Provides the composable that builds the target of a staff record page's "History" button: the audit log filtered to that record (`GET /audit?target=<id>`). The link is shown only when the build actually ships the audit route and the current visitor is permitted to open it.
- `src/kernel/inbox-notices.ts` — Provides a read-only view of the notification inbox for code that must not import the module that fills it. The inbox module stores each server row in a persistent toolkit message's `meta`, stamped `source: 'inbox'`. This file reads that stamp plus the row's `code` and `readAt`, so a counter (such as the bell) can follow the inbox without depending on the filling module.
- `src/kernel/record-routes.ts` — Maps records named by two kernel-side readers to the staff page that displays them: the audit log (by target type) and the webhook delivery log (by event family or event name). Enabled modules' `auditTargets` and `eventTargets` are installed once at boot. This is needed because the kernel may not import `@/modules`, and those readers may not import the modules that own the records.
- `src/kernel/registry.ts` — Defines the typed module registry for the frontend. Each domain module declares everything it needs the application to do for it in one typed object (`AppModule`). `src/modules.ts` lists the enabled modules, and this file turns that list into a running application. Modules are listed explicitly, not discovered from the filesystem. That keeps the build statically typed and tree-shakeable, and enabling or disabling a domain is a one-line edit. It mirrors the backend registry in concept and field names (`name`, `routes`), but uses vue-router records, so there is no `basePath`.
- `src/kernel/route-access.ts` — Defines the single rule that decides whether a visitor may enter a route and whether its link should be shown. It lives in the kernel because four callers ask the same question: the router guard, the nav, the History link, and the api-keys revoke question's audit link. Keeping one expression means they cannot disagree.
- `src/kernel/route-link.ts` — Provides module-system-generic helpers for building a route location to a sibling module's route only when that route actually exists in the current build. A module reaching a sibling's route by name creates a dependency that `dependsOn` cannot see, so these helpers use `router.hasRoute` to avoid `vue-router`'s throw on an unresolved name. The file lives in `kernel` rather than `src/app` because it knows only the module system's `hasRoute` contract, not this app's routes, and modules may import kernel but never `src/app` (per the module-boundary rules in `eslint.config.ts`).
- `src/kernel/slots.ts` — Defines the extension-point mechanism ("slots") for the module system. A module *owns* a slot (a place in one of its views), and other modules *contribute* components to it via their manifest's `slots` field. The owner renders whatever arrives through `useSlot(name)` and never imports its contributors, so dependencies run contributor → owner (e.g. a product page can offer "add to cart" without `products` knowing about the cart).
- `src/kernel/use-badge-refresh.ts` — A Vue composable that decides when a staff nav badge should re-read its count. It is written once and shared by every badge that has its own read. It re-reads on person-driven triggers only (route change, tab visibility, viewer change, staff notices). There is no timer.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

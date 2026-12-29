---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/observability/
files: 20
updated: 2026-12-29T06:24:54.574455+00:00
---

# src/modules/observability/

## Purpose

The `observability` module covers the app's operational and audit visibility. It has three parts. An admin ops console shows service health, KPIs and the platform-wide audit log. A site-level audit log page shows the site's own audit trail and the history of a single record. A realtime SSE playground shows the live metrics stream. It also adds two items to other pages: a privacy-page entry and a "who opened my data" panel on the profile page.

## Key parts

- **Manifest and wiring** (`module.ts`, `routes.ts`, `index.ts`, `response-schemas.ts`)
  - `module.ts` builds the `AppModule` object that the kernel registry consumes. It assembles routes, nav entries, locale loaders, the response-schema loader and slot contributions.
  - `routes.ts` defines three lazy-loaded, authenticated routes. Each is gated by `meta.access` and `meta.can`.
  - `response-schemas.ts` collects the response-schema rows for the operations that the generated route table attributes to `observability`.
  - `index.ts` is the public barrel for sibling modules.
- **Views** (`views/`)
  - `Admin.vue` is the platform-operator dashboard shell. It owns the active tab and passes health and metrics state to the overview tab.
  - `AuditLog.vue` is the site's own audit page. Tenant roles holding `read:AuditLog` can open it. It also shows one record's history when opened with `?target=<id>`.
  - `RealtimePlayground.vue` shows the SSE connection status, connect/disconnect controls, KPI tiles and an event feed.
- **Audit components** (`components/`)
  - `AdminAuditTab.vue` is a self-fetching filter form, table and pager. Its `endpoint` prop selects which of two reads it uses. The same component serves the dashboard tab, a record's history and the site-wide page.
  - `AuditMetadataDetail.vue` is a generic collapsible view of an entry's `metadata`, including the `changes` table.
  - `audit-target.ts` turns `targetType`/`targetId` into a router link to the target's detail page. The link exists only when an enabled module declared it through `AppModule.auditTargets`. The file also shortens ids for the table.
- **Dashboard and slot components** (`components/`)
  - `AdminOverviewTab.vue` is a stateless Overview tab. It renders KPI cards and status dots from props.
  - `ObservabilityPrivacyItem.vue` fills the `privacy-sections` slot.
  - `ProfileConsultations.vue` fills the `profile-sections` slot. It lists when staff opened the signed-in person's records, which kind of record, and why. It never shows the staff member.
- **Data composables** (`composables/`)
  - `use-admin-observability.ts` wraps the health and metrics-overview reads.
  - `use-audit-trail.ts` fetches one page of an audit trail.
  - `use-consultations.ts` reads `GET /account/consultations`.
  - All three keep failures in an error ref instead of rejecting, so a partly failing stack still renders what responded.
- **Realtime** (`use-realtime-observability.ts`, `store.ts`)
  - `use-realtime-observability.ts` keeps a single module-level SSE connection. Remounting a consumer never opens a second stream.
  - `store.ts` is a Pinia store of pure state: connection status, the latest payloads and a capped event feed.
- **Types and enums** (`types.ts`, `enums.ts`)
  - `types.ts` holds view-layer types only. Contract types come from `@types`.
  - `enums.ts` re-exports the audit outcome enum from `@api`, because `.vue` files may not import `@api` directly.

## How it connects

- **`src/kernel/`**: `module.ts` produces the `AppModule` that the kernel registry consumes. The module uses the kernel's slot mechanism (`privacy-sections`, `profile-sections`) and the `AppModule.auditTargets` declarations to link audit rows to other modules' record pages. Response schemas, and the generated route table they come from, feed the HTTP layer's envelope validation.
- **`src/modules/account/`**: `use-consultations.ts` reads the account endpoint `/account/consultations`. `ProfileConsultations.vue` and `ObservabilityPrivacyItem.vue` appear on the account module's profile and privacy pages through slots. Those pages come from the account module, not this one.
- **`src/infrastructure/utils/`**: the composables use shared infrastructure helpers, for example `useAsyncAction` for loading, data and error state. I couldn't confirm the exact origin of that helper from the module descriptions.

## Where to start

- `module.ts`: shows everything the module contributes in one place, including routes, nav, slots and locales.
- `components/AdminAuditTab.vue`, together with `composables/use-audit-trail.ts`: the most reused piece. It shows the module's fetch, pagination and error-handling pattern, which the other composables follow.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_observability["src/modules/observability/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_kernel["src/kernel/<br/>9 files"]
    m_src_modules_account["src/modules/account/<br/>18 files"]
    m_src_modules_observability --- m_src_infrastructure_utils
    m_src_modules_observability --- m_src_kernel
    m_src_modules_observability --- m_src_modules_account
    style m_src_modules_observability stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_kernel|src/kernel/]] · [[boilerplate-vue-frontend_src_modules_account|src/modules/account/]]

## Files
- `src/modules/observability/audit-target.ts` — Decides how an audit-log row's target is displayed and linked. It turns a row's `targetType`/`targetId` into a router location for the target record's detail page (when an enabled module declared one via `AppModule.auditTargets`) and produces a short, table-friendly form of the target id.
- `src/modules/observability/components/AdminAuditTab.vue` — A self-fetching audit-log tab for the observability module. It renders a filter form, a data table and a pager over one audit trail. The `endpoint` prop picks which of the two contract-backed reads `useAuditTrail` drives. One component therefore serves the platform dashboard's audit tab, a record's own history and the site-wide audit page, with no duplicated fetch or pagination wiring.
- `src/modules/observability/components/AdminOverviewTab.vue` — The Overview tab of the admin dashboard. It turns the health and metrics payloads that the parent view fetches into KPI cards, status dots and detail sections. The status colours and glyph mappings are pure functions of the props, so the tab keeps no state of its own. Fetching and refreshing stay with the parent.
- `src/modules/observability/components/AuditMetadataDetail.vue` — A collapsible detail view for an audit entry's `metadata`. It lists every metadata key with its value, and shows the special `changes` object (field → `{ from, to }`) as its own small table. It is deliberately generic: it reads no action name, so new audited actions display their extra data without changes here. It renders nothing when there is no metadata to show.
- `src/modules/observability/components/ObservabilityPrivacyItem.vue` — A small Vue component that the `observability` module contributes to the `privacy-sections` slot, as one list item in the red box on the privacy page. It describes the security history: sign-ins and other recorded actions, stored with the full address and the browser. Because the item is contributed by the module, a build without `observability` doesn't list any of it.
- `src/modules/observability/components/ProfileConsultations.vue` — A "who opened my data" panel for the signed-in person. It lists each time staff opened a record about them: when, which kind of record, and why. The staff member is never shown, because the server does not send it. It fills the profile page's `profile-sections` slot and reads no store.
- `src/modules/observability/composables/use-admin-observability.ts` — Composable that wraps the admin dashboard's two read endpoints: health (`GET /observability/health`) and metrics overview (`GET /observability/metrics/overview`). Each call's loading, data and error state is handled by `useAsyncAction`, so a failure ends up in that panel's own error ref instead of rejecting. This lets a partially available stack still render the panel that responded. The audit trail is deliberately excluded: `AdminAuditTab.vue` fetches it through `useAuditTrail`, so that component can be reused for a record's history and the site-wide audit page.
- `src/modules/observability/composables/use-audit-trail.ts` — A self-contained composable that fetches one page of an audit trail for `AdminAuditTab.vue`. A single `endpoint` argument selects between two contract-backed reads. As a result, the platform dashboard's audit tab, a record's own history and the site-wide audit page share the same pagination and error handling instead of each keeping a copy. It follows the pattern of `useAdminObservability`.
- `src/modules/observability/composables/use-consultations.ts` — A Vue composable that backs the profile card showing when staff opened the signed-in person's data. It reads one page of consultations, newest first, from `GET /account/consultations`. It follows the shape of `use-audit-trail.ts`. A failed read is stored in `error` and the promise does not reject, so a dead endpoint shows a message on the card and the profile still renders.
- `src/modules/observability/enums.ts` — Exposes the runtime enum constants that the observability module's templates branch on. It re-exports them one at a time from the generated API (`@api`). A `.vue` file may not import `@api` itself, so the Vue components get the enums through this file instead. The only enum it covers is the audit trail's outcome filter, which is closed to its set in the URL.
- `src/modules/observability/index.ts` — Public barrel for the observability module. It re-exports everything the module offers to sibling modules, so other code imports from one entry point instead of reaching into internal files.
- `src/modules/observability/module.ts` — Module manifest for the `observability` domain. It assembles the module's routes, navigation entries, response-schema loader, locale loaders and slot contributions into one `AppModule` object that the kernel registry consumes. The module covers an admin ops console (service health, KPIs, the platform's audit log), the site's own audit trail, and a realtime SSE playground over the same metrics stream.
- `src/modules/observability/response-schemas.ts` — Declares the response-schema rows for the `observability` backend module. It collects every operation that the generated route table attributes to `observability` (the table is generated from `openapi.yaml`'s `x-module` stamps), so the HTTP layer can validate those response envelopes.
- `src/modules/observability/routes.ts` — Route table for the observability domain. It defines three authenticated pages: the platform-operator admin console, the site's own audit log, and a realtime SSE playground over the metrics stream. Each route is gated by `meta.access` and `meta.can` and lazy-loaded, so a view's bundle loads only when a permitted visitor navigates to it.
- `src/modules/observability/store.ts` — Pinia store holding the live state of the observability dashboard's SSE metrics stream: connection status, the latest payloads, and a capped event feed. It is pure state plus setters; the connection itself lives in `use-realtime-observability.ts`, which calls these actions.
- `src/modules/observability/types.ts` — View-layer types for the observability module. It holds the shapes the admin dashboard and realtime playground assemble on the client, which no single endpoint returns. It also holds the feed entry and connection lifecycle types for the SSE metrics stream. Contract types (`ObservabilityHealth`, `AuditEntryItem`, etc.) are not defined here. They come from `@types`, which re-exports the generated `@api` client types. Only UI and composition-specific types belong in this file.
- `src/modules/observability/use-realtime-observability.ts` — A Vue composable that manages a single module-level Server-Sent Events (SSE) connection feeding the observability dashboard. `connect` opens the stream and routes each typed event into the observability realtime store. `disconnect` tears the stream down. Because the client lives outside the composable's closure, re-mounting a consuming component never opens a second stream.
- `src/modules/observability/views/Admin.vue` — Admin dashboard shell for the observability module. It owns which tab (overview or audit) is active and passes shared observability state from `useAdminObservability` down to the overview tab. The audit tab is rendered separately and handles its own data.
- `src/modules/observability/views/AuditLog.vue` — Page view for the site's own audit trail. It is reachable by any tenant role that holds `read:AuditLog` (`manager`, `support`, `moderator`, `admin`). This differs from `Admin.vue`'s installation-wide tab, which only the platform `operator` can see. The page also shows the history of a single record when it is opened with `?target=<id>`. That link comes from the "History" link on `UserTarget.vue` and `OrderTarget.vue`.
- `src/modules/observability/views/RealtimePlayground.vue` — Route view (the "SSE observability" playground page) that displays live state from the realtime observability stream. It shows the connection status, connect/disconnect controls, KPI tiles for the latest event, and a scrollable feed of received events. The feed can toggle between a metric grid and raw JSON for each entry.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

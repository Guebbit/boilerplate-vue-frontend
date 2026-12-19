---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/observability/
files: 36
updated: 2026-12-19T06:54:31.044827+00:00
---

# src/modules/observability/

## Purpose

The observability module covers the app's operational and audit visibility. It has three authenticated pages: a platform-operator admin console (health, KPIs, platform audit log), the site's own audit trail, and a realtime SSE playground that streams metrics. It also supplies the "Who opened my data" panel on the profile page. It is a self-registering `AppModule`, so its routes, nav entries, locales and response validation live in this directory.

## Key parts

- **Manifest and wiring**
  - `module.ts` default-exports the `AppModule` manifest. It registers routes, nav entries, response-schema validation, locale loaders, dev-only blocks, and a slot contribution to `account`.
  - `routes.ts` defines three lazy-loaded routes gated by `meta.access`/`meta.can`.
  - `response-schemas.ts` collects the `observability` operations from the generated route table.
  - `index.ts` is the public barrel for sibling modules.
- **Views** (`views/`)
  - `Admin.vue` is the dashboard shell. It owns the active tab and passes health and metrics state to the overview tab.
  - `AuditLog.vue` is the site audit page. It reads `?target=` from the query string to scope a single record's history.
  - `RealtimePlayground.vue` shows connection controls, KPI tiles and a feed of live events.
- **Audit trail**
  - `components/AdminAuditTab.vue` is a self-fetching filter form, table and pager. Its `endpoint` prop selects which of two contract-backed reads it uses, so one component serves the dashboard tab, a record's history and the site-wide page.
  - `composables/use-audit-trail.ts` fetches one page of the trail for that component.
  - `components/AuditMetadataDetail.vue` shows an entry's metadata generically, with `changes` as a before/after table.
  - `audit-target.ts` turns `targetType`/`targetId` into a detail-page router location and a shortened id. A location is produced only when an enabled module declared the target through `AppModule.auditTargets`.
- **Admin dashboard data**
  - `composables/use-admin-observability.ts` wraps the health and metrics-overview endpoints. Each panel keeps its own error, so one failing endpoint doesn't block the other.
  - `components/AdminOverviewTab.vue` is stateless. It renders the KPI cards, status dots and detail sections from props.
- **Realtime stream**
  - `use-realtime-observability.ts` holds one module-level SSE connection and routes each event into the store.
  - `store.ts` is a Pinia store of pure state: connection status, latest payloads and a capped event feed.
- **Profile consultations**
  - `components/ProfileConsultations.vue` and `composables/use-consultations.ts` list when staff opened the signed-in person's records. They read `GET /account/consultations`, and the staff member is never shown.
- **Shared types and enums**
  - `types.ts` holds view-layer types: KPI card, audit filter form, SSE feed entry and connection lifecycle. Contract types come from `@types`.
  - `enums.ts` re-exports runtime enums from `@api`, because `.vue` files can't import `@api` directly.
- **Tests** (`tests/`)
  - Vitest specs sit beside each component, composable, route table and the store.
  - `tests/e2e/` holds Cypress specs for a11y, visual regression, roles, realtime and consultations. They live in the module so they are removed with it.

## How it connects

- **`src/modules/account/`**: `module.ts` contributes a slot to `account`, and `ProfileConsultations.vue` fills the profile page's `profile-sections` slot. Its `use-consultations.ts` calls the account endpoint `GET /account/consultations`. The `UserTarget.vue` "History" link points into the audit page with `?target=`.
- **`src/infrastructure/utils/`**: Composables rely on shared infrastructure. `useAsyncAction` handles loading and error state, and `createSseClient` provides the SSE transport. Their own tests live under `tests/unit/infrastructure/`.
- **`src/` and the repository root**: The module depends on `@api` (generated client), `@types`, the kernel's `AppModule` contract, and the shared Cypress sweep helpers (a11y, `sweepVisual`). `response-schemas.ts` derives its rows from the generated route table, which comes from `openapi.yaml`'s `x-module` stamps.
- **`scripts/mutation/`**: The dependency graph lists it, but the evidence here doesn't show how it is used.

## Where to start

- `module.ts`: shows everything the module registers in one place.
- `views/Admin.vue` and `components/AdminAuditTab.vue`: the main screens, and the reuse pattern behind the audit pages.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_observability["src/modules/observability/"]
    m_scripts_mutation["scripts/mutation/<br/>10 files"]
    m_src["src/<br/>28 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account["src/modules/account/<br/>99 files"]
    m_src_modules_observability --- m_scripts_mutation
    m_src_modules_observability --- m_src
    m_src_modules_observability --- m_src_infrastructure_utils
    m_src_modules_observability --- m_src_modules_account
    style m_src_modules_observability stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_scripts_mutation|scripts/mutation/]] · [[target-repo_src|src/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account|src/modules/account/]]

## Files
- `src/modules/observability/audit-target.ts` — Decides how an audit-log row's target is displayed and linked. It turns a row's `targetType`/`targetId` into a router location for the target record's detail page (when an enabled module declared one via `AppModule.auditTargets`) and produces a short, table-friendly form of the target id.
- `src/modules/observability/components/AdminAuditTab.vue` — A self-fetching audit-log tab: a filter form, a data table and a pager over one audit trail. The `endpoint` prop picks which of two contract-backed reads `useAuditTrail` drives, so the same component serves the platform dashboard's audit tab, a single record's history and the site-wide audit page.
- `src/modules/observability/components/AdminOverviewTab.vue` — The Overview tab of the admin dashboard. It turns the health and metrics payloads that the parent view fetched into KPI cards, status dots and detail sections. It holds no state of its own. Every colour and glyph mapping is a pure function of the props.
- `src/modules/observability/components/AuditMetadataDetail.vue` — A collapsible detail view for an audit entry's `metadata`. It lists every metadata key with its value, and shows the special `changes` object (field → `{ from, to }`) as its own small table. It is deliberately generic: it reads no action name, so new audited actions display their extra data without changes here. It renders nothing when there is no metadata to show.
- `src/modules/observability/components/ProfileConsultations.vue` — A "who opened my data" panel for the signed-in person. It lists each time staff opened a record about them: when, which kind of record, and why. The staff member is never shown, because the server does not send it. It fills the profile page's `profile-sections` slot and reads no store.
- `src/modules/observability/composables/use-admin-observability.ts` — Composable that wraps the admin dashboard's two read endpoints: health (`GET /observability/health`) and metrics overview (`GET /observability/metrics/overview`). Each call's loading, data and error state is handled by `useAsyncAction`, so a failure ends up in that panel's own error ref instead of rejecting. This lets a partially available stack still render the panel that responded. The audit trail is deliberately excluded: `AdminAuditTab.vue` fetches it through `useAuditTrail`, so that component can be reused for a record's history and the site-wide audit page.
- `src/modules/observability/composables/use-audit-trail.ts` — A self-contained composable that fetches one page of an audit trail for `AdminAuditTab.vue`. A single `endpoint` argument selects between two contract-backed reads. As a result, the platform dashboard's audit tab, a record's own history and the site-wide audit page share the same pagination and error handling instead of each keeping a copy. It follows the pattern of `useAdminObservability`.
- `src/modules/observability/composables/use-consultations.ts` — A Vue composable that backs the profile card showing when staff opened the signed-in person's data. It reads one page of consultations, newest first, from `GET /account/consultations`. It follows the shape of `use-audit-trail.ts`. A failed read is stored in `error` and the promise does not reject, so a dead endpoint shows a message on the card and the profile still renders.
- `src/modules/observability/enums.ts` — Exposes the runtime enum constants that the observability module's templates branch on. It re-exports them one at a time from the generated API (`@api`). A `.vue` file may not import `@api` itself, so the Vue components get the enums through this file instead. The only enum it covers is the audit trail's outcome filter, which is closed to its set in the URL.
- `src/modules/observability/index.ts` — Public barrel for the observability module. It re-exports everything the module offers to sibling modules, so other code imports from one entry point instead of reaching into internal files.
- `src/modules/observability/module.ts` — Module manifest for the observability domain. It default-exports an `AppModule` object that registers the domain with the kernel: routes, nav entries, response-schema validation, locale loaders, dev-only blocks, and a slot contribution to the `account` module. It covers an admin ops console (health, KPIs, platform audit log), the site's audit trail, and a realtime SSE playground over the same metrics stream.
- `src/modules/observability/response-schemas.ts` — Declares the response-schema rows for the `observability` backend module. It collects every operation that the generated route table attributes to `observability` (the table is generated from `openapi.yaml`'s `x-module` stamps), so the HTTP layer can validate those response envelopes.
- `src/modules/observability/routes.ts` — Route table for the observability domain. It defines three authenticated pages: the platform-operator admin console, the site's own audit log, and a realtime SSE playground over the same metrics stream. Each route is gated by `meta.access`/`meta.can` and its view is lazy-loaded, so a bundle only loads when a visitor with the matching rule navigates there.
- `src/modules/observability/store.ts` — Pinia store holding the live state of the observability dashboard's SSE metrics stream: connection status, the latest payloads, and a capped event feed. It is pure state plus setters; the connection itself lives in `use-realtime-observability.ts`, which calls these actions.
- `src/modules/observability/tests/admin-audit-tab.spec.ts` — Vitest spec for `AdminAuditTab.vue`, the self-fetching audit-trail tab. It covers what `use-audit-trail.spec.ts` does not: mounting fires the initial load, the `target` prop reaches the request, and the filter form's search re-fetches through the same `endpoint`. It also covers the target column and correlation ids rendering.
- `src/modules/observability/tests/admin-overview-tab.spec.ts` — Vitest unit spec for `AdminOverviewTab.vue`. It covers only the parts of the tab that are read directly off the health and metrics payloads, not derived from a status. These are the parked-jobs card, the Jobs and Outbox cards, the database and in-flight rows of System, the locale-formatted error-rate KPI, and the Totals card filled by modules' `figures`. Other KPIs and sections are deliberately left to other suites.
- `src/modules/observability/tests/audit-log-view.spec.ts` — Vitest spec for the `AuditLog.vue` page. It checks one thing: the page reads `target` from its own query string and passes it directly to `AdminAuditTab`. This means a "History" link (from `UserTarget.vue`) and the plain `/audit` nav entry both land on the same page, scoped correctly. `AdminAuditTab` is stubbed here, and its own fetching is tested in `admin-audit-tab.spec.ts`.
- `src/modules/observability/tests/audit-metadata-detail.spec.ts` — Vitest unit spec for `AuditMetadataDetail.vue`, the generic "what changed" row of an audit entry. It renders every metadata key as a label/value pair and renders `changes` as a before/after table. The component reads no action name, so these tests pin the shape handling rather than any specific audited action.
- `src/modules/observability/tests/audit-target.spec.ts` — Vitest spec for `auditTargetLocation` and `shortTargetId` from `src/modules/observability/audit-target.ts`. It pins down which audit targets link to a detail page (types with a registered detail route, in a build that ships that route) and how target IDs are shortened for display.
- `src/modules/observability/tests/e2e/a11y.cy.ts` — Cypress e2e spec that lists the observability module's own routes for accessibility checking. It is co-located with the module so that removing the module also removes its a11y coverage, instead of leaving a central list that names routes the app no longer serves. The file is only the route list. The sweep logic lives elsewhere.
- `src/modules/observability/tests/e2e/admin.visual.cy.ts` — Cypress visual-regression spec for the observability module's admin screen (`/en/admin`). It is a screen list only: it declares which page to photograph and which volatile regions to mask, then hands everything to the shared sweep helper. Baseline PNGs are stored in `__snapshots__/` beside this file so they are removed together with the module.
- `src/modules/observability/tests/e2e/consultations.cy.ts` — A Cypress end-to-end spec for the "Who opened my data" section of the profile page, run against the real API. It checks that when a staff member opens a customer's record, the customer's profile lists that visit with a purpose but without identifying the staff member, and that other users see nothing.
- `src/modules/observability/tests/e2e/realtime.cy.ts` — Cypress end-to-end spec for the live observability stream. It exercises a real `EventSource` on the operator's session cookie, with frames validated against the AsyncAPI contract (the e2e build sets `VITE_VALIDATE_RESPONSES`) and rendered by the playground page at `/en/playground/realtime`. It asserts two server-chosen events: the snapshot pushed when the stream opens, and a periodic update that reflects traffic generated by the test itself.
- `src/modules/observability/tests/e2e/realtime.visual.cy.ts` — Cypress visual-regression spec for the observability module's realtime playground screen. It does not contain test logic itself. It declares the screen to the shared `sweepVisual` runner, which visits the page and diffs a screenshot against its stored baseline.
- `src/modules/observability/tests/e2e/roles.cy.ts` — Cypress end-to-end spec that checks which personas may open the observability module's pages (admin, realtime playground, audit trail). For each persona, the browser's behavior must match what that persona's own rules say. The spec is co-located with the module, so deleting the module deletes its sweep.
- `src/modules/observability/tests/profile-consultations.spec.ts` — Vitest unit spec for the `ProfileConsultations` card on the profile page, which shows "who opened my data". It covers the card's states: localized wording for known record kinds, a fallback to the server's sentence for unknown kinds, an empty state, an error state, and pagination.
- `src/modules/observability/tests/routes.spec.ts` — A Vitest spec that pins the access requirements declared by every route in the observability module (the console, the site's audit trail and the realtime playground). It guards against a route silently losing its `meta.access`, which would leave it publicly reachable while every other test keeps passing. It checks that the declarations exist; enforcement is covered by the router spec.
- `src/modules/observability/tests/store.spec.ts` — Vitest unit tests for the realtime observability Pinia store (`useObservabilityRealtimeStore`). They check each store action's effect on state, using a fresh Pinia instance for every test.
- `src/modules/observability/tests/use-admin-observability.spec.ts` — Unit tests for the `useAdminObservability` composable that backs the Admin dashboard. The two endpoints are mocked at `@api`, so the tests cover composition: each fetcher writes only its own slice of state, and a failing endpoint shows an error message while the other panel still renders. Audit-trail behaviour is covered separately in `use-audit-trail.spec.ts`. Loading/error bookkeeping belongs to `useAsyncAction` and is tested in `tests/unit/infrastructure/utils/errors.spec.ts`. This file asserts only the fallback messages the composable configures.
- `src/modules/observability/tests/use-audit-trail.spec.ts` — Vitest unit tests for the `useAuditTrail` composable. `AdminAuditTab.vue` uses it to fetch all three audit surfaces. The tests pin four behaviours:
- `src/modules/observability/tests/use-realtime-observability.spec.ts` — Unit tests for the SSE composable `useRealtimeObservability` that feeds the observability dashboard. The transport is mocked (`createSseClient`), so the tests cover only the wiring. They check which URL is opened, which store action each event name reaches, and that the module-level singleton client is closed before a second connection replaces it. The transport itself is tested elsewhere, in `tests/unit/infrastructure/create-sse-client.*.spec.ts`.
- `src/modules/observability/types.ts` — View-layer types for the observability domain. It defines the shapes that the admin dashboard and the realtime playground assemble themselves, because no single endpoint returns them. These include the KPI card, the audit filter form state, the SSE feed entry, and the SSE connection lifecycle. Contract types (`ObservabilityHealth`, `AuditEntryItem`, etc.) come from `@types`, which re-exports the generated `@api` client types. Only UI and composition-specific types belong in this file.
- `src/modules/observability/use-realtime-observability.ts` — A Vue composable that manages a single module-level Server-Sent Events (SSE) connection feeding the observability dashboard. `connect` opens the stream and routes each typed event into the observability realtime store. `disconnect` tears the stream down. Because the client lives outside the composable's closure, re-mounting a consuming component never opens a second stream.
- `src/modules/observability/views/Admin.vue` — Admin dashboard shell for the observability module. It owns which tab (overview or audit) is active and passes shared observability state from `useAdminObservability` down to the overview tab. The audit tab is rendered separately and handles its own data.
- `src/modules/observability/views/AuditLog.vue` — Route-level page for the site's own audit trail. It is reachable by any tenant role that holds `read:AuditLog` (`manager`, `support`, `moderator`, `admin`), unlike `Admin.vue`'s installation-wide tab, which is limited to platform `operator`s. It also serves as a single record's history: `?target=<id>` pre-fills the target filter. This is set by the "History" link on `UserTarget.vue` and similar target components.
- `src/modules/observability/views/RealtimePlayground.vue` — Route view (the "SSE observability" playground page) that displays live state from the realtime observability stream. It shows the connection status, connect/disconnect controls, KPI tiles for the latest event, and a scrollable feed of received events. The feed can toggle between a metric grid and raw JSON for each entry.

---
[[target-repo_INDEX|← target-repo index]]

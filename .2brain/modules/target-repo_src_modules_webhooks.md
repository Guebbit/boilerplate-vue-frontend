---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/webhooks/
files: 38
updated: 2026-12-19T06:54:59.793061+00:00
---

# src/modules/webhooks/

## Purpose

The `webhooks` module manages webhook subscriptions (who is notified of what, including the signing-secret ring) and the delivery log behind them. It is a self-contained feature module. It registers its routes, nav entries, audit target, response schemas and locale loaders with the app's module registry through `module.ts`, and it declares no dependencies on other modules.

## Key parts

- **Manifest and wiring**
  - `module.ts` registers the module as an `AppModule`.
  - `routes.ts` maps each path to a lazy-loaded view and the permission rule the router guard checks. A read-only role can see the list and logs but can't create or edit.
  - `response-schemas.ts` declares response-envelope validation for the operations that `openapi.yaml` attributes to `webhooks`.
  - `index.ts` is the public barrel. Sibling modules import only from it.
  - `enums.ts` re-exports generated `@api` enums, because `.vue` files can't import `@api` directly.
- **Views** (`views/`)
  - `WebhooksList.vue` is the paginated search with a `DataTable`.
  - `WebhookCreate.vue` creates a subscription and shows the one-time signing secret in a modal. It navigates to the detail page only after the modal is dismissed.
  - `WebhookEdit.vue` edits `url`, `description` and `eventTypes` only.
  - `WebhookTarget.vue` is the detail page. It offers enable/disable, rotate secret, remove secret and delete, and shows each button only if the record's own `actions` flag allows it.
  - `WebhookDeliveries.vue` is the delivery log. It keeps filters and page in the route query so a view can be bookmarked or shared.
- **Components** (`components/`)
  - `SubscriptionStatusChip.vue` is the single place that defines how a subscription's status is worded and coloured.
  - `WebhookDeliveriesFilters.vue` is the presentational filter bar, table and pager. It renders from props and emits `search`. It never fetches.
- **State** (`store.ts`, `badge-store.ts`, `schemas.ts`, `types.ts`)
  - `store.ts` holds `useWebhooksStore`. It builds two `useStructureCrudApi` instances from `@guebbit/vue-toolkit`, one for subscriptions and one for deliveries. It also holds hand-written actions for one-time plaintext secrets, which are returned to the caller but never cached.
  - `badge-store.ts` is a small separate store that holds only the nav-badge count. It is separate so the entry chunk doesn't pull in the generated schemas.
  - `schemas.ts` holds the Zod form schemas. Their error messages are i18n thunks, and the length limits and `https://` pattern come from `@api/schemas`.
  - `types.ts` holds view-only types.
- **Domain helpers** (`domain/`)
  - `subscription-status.ts` separates three states: enabled, paused by hand, and auto-disabled by the server's failure guard. It converts between wire fields, status values and list filters.
  - `event-options.ts` turns the server's event catalogue into UI decisions. Whether an event can be subscribed to comes from the catalogue's `actions.subscribe` flag, not from client-side rules.
- **Composable** (`composables/use-auto-disabled-badge.ts`) provides the count of auto-disabled subscriptions for the nav badge. It reads only for viewers allowed to read subscriptions.
- **Tests** (`tests/`)
  - Vitest specs cover the store, schemas, i18n, routes, domain helpers, views and the badge.
  - Cypress specs in `tests/e2e/` cover the functional flow, a11y, role access and failure scenarios. The a11y and roles specs are co-located so deleting the module also deletes them.

## How it connects

- The module's manifest declares no dependencies on other modules. The dependency graph links it to the repo root, `src/infrastructure/http/`, `src/infrastructure/utils/` and `src/modules/account/views/`. The provided material says nothing more about those relationships, so they aren't described here.
- It relies on the generated API (`@api`, `@api/schemas`) and `@guebbit/vue-toolkit`. Enums reach templates only through `enums.ts`.
- Other modules use the public surface in `index.ts`.
- `WebhookDeliveriesFilters.vue` follows the same split as `src/modules/observability/components/AdminAuditTab.vue`. `WebhookTarget.vue` links to the audit log, shown only to callers who hold `read:AuditLog`.
- The nav badge refreshes on the app's shared badge triggers.

## Where to start

- `module.ts` shows what the module registers and exposes, and `routes.ts` shows the screens and their permission rules.
- `store.ts` is where the data flow lives: the CRUD instances and the secret-handling actions that the views build on.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_webhooks["src/modules/webhooks/"]
    m_src_infrastructure_http["src/infrastructure/http/<br/>19 files"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>20 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_webhooks --- m_src_infrastructure_http
    m_src_modules_webhooks --- m_src_infrastructure_utils
    m_src_modules_webhooks --- m_src_modules_account_views
    style m_src_modules_webhooks stroke-width:3px
```

[[target-repo_ROOT|/ (repository root)]] · [[target-repo_src_infrastructure_http|src/infrastructure/http/]] · [[target-repo_src_infrastructure_utils|src/infrastructure/utils/]] · [[target-repo_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/webhooks/badge-store.ts` — A small Pinia store that holds only the count shown on the webhooks nav badge: how many webhook subscriptions the failure guard has auto-disabled. It is separate from the CRUD store in `store.ts` so the shell's entry chunk, which runs the badge accessor, doesn't pull in the generated schemas. Those schemas must stay in the webhooks route chunk.
- `src/modules/webhooks/components/SubscriptionStatusChip.vue` — A small Vue component that renders a webhook subscription's status as a single chip: enabled, paused by hand, or auto-disabled by the failure guard. The wording and colour are defined here so the list and detail views cannot drift apart.
- `src/modules/webhooks/components/WebhookDeliveriesFilters.vue` — The webhook delivery log's filter bar, table and pager in one component. It keeps the filter form's local state and turns it into a `search` emit. It renders only from props the parent passes back in and never fetches anything itself. It follows the same split as `src/modules/observability/components/AdminAuditTab.vue`.
- `src/modules/webhooks/composables/use-auto-disabled-badge.ts` — Provides the count shown on the webhooks nav entry's badge. The count is the number of webhook subscriptions the failure guard has automatically disabled, which only a person can re-enable. The composable reads the total from the subscriptions list's own total. It only does this for a viewer who is allowed to read subscriptions, and it refreshes on the shared badge triggers.
- `src/modules/webhooks/domain/event-options.ts` — Small domain helpers that turn the server's event catalogue into UI decisions for the webhook forms. Whether the caller may subscribe to an event comes from the catalogue's `actions.subscribe` flag, which the server sets because the caller holds the event's read rule. No client re-derives that rule.
- `src/modules/webhooks/domain/subscription-status.ts` — Single place where a webhook subscription's three states are distinguished. The server stores `disabledAt` and `autoDisabledAt` (set only when its failure guard disabled the subscription) and derives `enabled`. The UI treats these as three states, because "paused by hand" and "switched off after repeated failures" call for different responses from the user. This file converts between wire fields, status values, and server list filters.
- `src/modules/webhooks/enums.ts` — Re-exports runtime enum constants from the generated API (`@api`) so the webhooks module's templates can branch on them. A `.vue` file may not import `@api` itself, so the enums go through this file, and the module barrel republishes them.
- `src/modules/webhooks/index.ts` — Public barrel for the `webhooks` module. It lists everything sibling modules are allowed to import from webhooks, so they don't need to reach into internal paths. Unused exports are tolerated on purpose, because a missing export would push the next author to copy the logic.
- `src/modules/webhooks/module.ts` — Module manifest for the webhooks feature. It registers the module's routes, navigation entries, audit target, response schemas, locale loaders and dev-only help block with the app's module registry (`AppModule`). The webhooks module manages subscriptions (who is notified of what, the signing secret ring) and the delivery log behind them. It has no dependencies on other modules.
- `src/modules/webhooks/response-schemas.ts` — Declares the response-schema rows for the `webhooks` backend module. It selects every operation that `openapi.yaml`'s `x-module` stamps attribute to `webhooks`. This lets the module register its own response-envelope validation.
- `src/modules/webhooks/routes.ts` — Route table for the webhooks module. Each record pairs a path with a lazy-loaded view and the permission rule the router guard checks. Each screen declares the specific action it needs, so a read-only role can see the list and logs but can't create or edit subscriptions.
- `src/modules/webhooks/schemas.ts` — Zod validation schemas for the webhook subscription form. Error messages are i18n thunks (`error: () => translate(...)`), so they resolve when the schema is parsed rather than when it is defined. Length limits and the `https://` pattern come from the generated API contract (`@api/schemas`).
- `src/modules/webhooks/store.ts` — Pinia store (`useWebhooksStore`, id `'webhooks'`) for webhook subscriptions and their delivery log. It builds two `useStructureCrudApi` instances from `@guebbit/vue-toolkit`: subscriptions with CRUD minus the generic create, and deliveries with read and replay only. It also holds the hand-written actions that don't fit the generic shape, mainly the ones that handle one-time plaintext secrets.
- `src/modules/webhooks/tests/auto-disabled-badge.spec.ts` — Vitest unit spec for the webhooks nav badge (`src/modules/webhooks/composables/use-auto-disabled-badge.ts`). It checks that the badge shows the total of subscriptions the failure guard auto-disabled. It also checks that the badge is read passively, only for a session that may read subscriptions, and that it clears on sign-out.
- `src/modules/webhooks/tests/e2e/a11y.cy.ts` — Cypress accessibility sweep for the webhooks module. It supplies the module's route list to the shared `sweepA11y` helper and runs it as the `admin` user. It is co-located with the module so that deleting the module also deletes its a11y coverage. `tests/cross-cutting/a11y-coverage.spec.ts` asserts that every routed module has one of these files.
- `src/modules/webhooks/tests/e2e/actions.cy.ts` — Cypress e2e spec that declares the webhooks module's failure scenarios as rows and hands them to the shared `actionTable` runner. Each row has a request answered with a server fault. The row must show the alert, keep what the user typed (or keep the row listed), and work again once the stub is removed.
- `src/modules/webhooks/tests/e2e/roles.cy.ts` — Cypress e2e spec that checks which personas (roles) may open the webhook pages. For each page listed, the browser's behavior must agree with what that persona's own permission rules say. The file is co-located with the webhooks module so that deleting the module also deletes its sweep. It holds only the case list. The sweeping logic lives in the helper.
- `src/modules/webhooks/tests/e2e/webhooks.cy.ts` — Cypress end-to-end spec that drives the real app to cover the admin-only webhook subscriptions module: list, create, edit, delivery log and delete. Accessibility checks live in a separate spec (`a11y.cy.ts`), so this file covers functional behavior only.
- `src/modules/webhooks/tests/event-options.spec.ts` — Vitest spec for the two decisions the webhook forms take from the event catalogue: whether an event option is pickable, and whether a stored filter locks the url and events fields. It pins down behavior of the helpers in `src/modules/webhooks/domain/event-options.ts`.
- `src/modules/webhooks/tests/record-targets.spec.ts` — A Vitest spec checking that the `webhooks` module declares the staff page for the records it owns. It reads the declaration the way the audit log and the notification bell do: through the kernel registry, with only this module installed.
- `src/modules/webhooks/tests/routes.spec.ts` — A Vitest spec that pins the `meta.access` and `meta.can` values declared by every route in the webhooks module. It checks the module's raw route records by name, with no resolved router, locale prefix, or app bootstrap. A route that quietly loses `meta.access` looks the same as a public one, so the expected values are written out explicitly rather than derived. It checks that the declarations exist. The router spec separately checks that enforcement is attached.
- `src/modules/webhooks/tests/schemas-i18n.spec.ts` — Domain-level test proving that the webhooks module's Zod schema and its locale dictionaries agree: validation messages follow the active locale. The general mechanism (thunked Zod messages re-resolving at parse time) is tested once elsewhere in `tests/cross-cutting/schemas-i18n.spec.ts` with an invented schema. This file checks the real webhooks schema and its `en`/`it` JSON files. It runs against the real vue-i18n instance, not a mock, because a mocked `t` would still pass if a message were frozen in the wrong language.
- `src/modules/webhooks/tests/schemas.spec.ts` — Vitest suite for the webhook subscription form rules in `src/modules/webhooks/schemas.ts`: URL and event-type validation, plus the description length bound. Error message text is deliberately not tested here. The module doc says it belongs to a separate `schemas-i18n.spec.ts`.
- `src/modules/webhooks/tests/store.spec.ts` — Unit tests for the webhooks Pinia store (`useWebhooksStore`). They mock `orvalMutator` directly and inspect the raw requests the store's actions send, following the same shape as the users and products store tests. Their distinctive job is checking that the one-time plaintext secrets returned by `createSubscription` and `createSecret` reach the caller but are never left in the store's cached state.
- `src/modules/webhooks/tests/subscription-status.spec.ts` — Vitest spec for the subscription-status helpers in `src/modules/webhooks/domain/subscription-status.ts`. It pins down how a webhook subscription's three states are told apart: enabled, paused by hand, and auto-disabled by the server's failure guard. It also covers the conversion between a status and a filter object.
- `src/modules/webhooks/tests/webhook-create-view.spec.ts` — Vitest suite for the webhook subscription create page (`WebhookCreate.vue`). It mounts the real view against a real memory-history router and checks client-side validation, the exact payload sent, the one-time secret reveal, and where `Done` navigates. Store calls are spied at the store level. The HTTP layer has its own tests.
- `src/modules/webhooks/tests/webhook-deliveries-refresh.spec.ts` — Integration-style Vitest spec for the Refresh button on the webhook delivery log page. The store caches list reads for an hour, so a plain second `search()` would never reach the API. The test checks that Refresh forces a read past the cache, so a delivery that arrived after the first load becomes visible. Only the `listWebhookDeliveries` client call is mocked. The real store, search and page run together, and the test asserts on the requests that go out.
- `src/modules/webhooks/tests/webhook-deliveries-rows.spec.ts` — Vitest spec for the row rendering of the webhook delivery log. It mounts `WebhookDeliveriesFilters` and checks the `data-test` hooks on each row, so other specs can assert that a delivery for an event type exists without depending on its status. The status stays `pending` where no broker runs. The spec also covers the Replay and Refresh controls and the per-row link to the delivery's subject record.
- `src/modules/webhooks/tests/webhook-edit-view.spec.ts` — A Vitest suite that mounts the real `WebhookEdit` page against a real memory-history router and checks what the page sends to `updateSubscription`. It covers the PATCH rule that a cleared `description` must become `null` (an empty string is invalid) and that an untouched field is omitted. The record comes from the store's cache, seeded by hand. The page's own load (`watchSubscription`) is tested in `store.spec.ts`.
- `src/modules/webhooks/tests/webhook-target-confirm-once.spec.ts` — Vitest spec for the `WebhookTarget` view. It checks that the confirm-then-write controls (remove a signing secret, delete the subscription, pause/disable it) ask and write only once when the button is pressed twice before the first answer arrives. It also checks that the page shows or hides controls according to the record's own `actions` flags and status.
- `src/modules/webhooks/tests/webhook-target-history.spec.ts` — Vitest spec for the "History" link on the webhook subscription page (`src/modules/webhooks/views/WebhookTarget.vue`). The link points to the audit log filtered on that subscription. It should appear only for a caller who holds the `read:AuditLog` ability.
- `src/modules/webhooks/tests/webhooks-list-view.spec.ts` — Vitest spec for the webhook subscriptions list page (`WebhooksList.vue`). It covers two behaviors: server-side sorting (the URL's `sort` is read first, and a header click writes `filters.sort`) and the failed-load state (the empty table says the load failed, not "no data"). Only `listWebhookSubscriptions` is mocked, so the real store, search and page run together.
- `src/modules/webhooks/types.ts` — Holds view-only types for the webhooks module. These types wire a view to a presentational component. They are not part of the API contract (`@types`) and are not the store's own state.
- `src/modules/webhooks/views/WebhookCreate.vue` — Page for creating a webhook subscription. It renders a form (URL, description, event types), validates and submits it, then shows the one-time signing secret in a reveal modal. Only after the visitor dismisses the modal does it navigate to the new subscription's detail page.
- `src/modules/webhooks/views/WebhookDeliveries.vue` — Delivery log page for the webhooks module. It connects the webhooks store's paginated delivery search to the `WebhookDeliveriesFilters` component. It keeps the current filters and page in the route query string, so a filtered view can be bookmarked or shared. That is why it is its own route and not a tab.
- `src/modules/webhooks/views/WebhookEdit.vue` — Edit page for a webhook subscription. It loads the record by route `id` and shows a form for `url`, `description` and `eventTypes`. Secret-ring actions and the on/off switch are deliberately left to the detail page. Only plain field editing happens here.
- `src/modules/webhooks/views/WebhookTarget.vue` — Read-only detail page for a single webhook subscription. It loads the record by route `id`, shows its fields, status and stats, and offers the actions the server would accept: enable/disable, rotate secret, remove secret, and delete. Each button shows only when the record's own `actions` flag allows it.
- `src/modules/webhooks/views/WebhooksList.vue` — Webhook subscriptions list/search page (component name `WebhooksListPage`). It connects the webhooks store's paginated search to a filter form and a `DataTable`. Each row has view, edit and delete actions.

---
[[target-repo_INDEX|← target-repo index]]

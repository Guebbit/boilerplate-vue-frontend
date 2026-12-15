---
tags:
  - 2brain
  - 2brain/module
  - project/target-repo
type: module
module: src/modules/webhooks/
files: 38
updated: 2026-12-14T12:55:25.265146+00:00
---

# src/modules/webhooks/

## Purpose

The `webhooks` module manages webhook subscriptions, meaning who gets notified of which events and their signing-secret ring. It also provides the delivery log behind those subscriptions. It is a self-contained feature module. It registers its own routes, nav entry, audit target, response schemas and locales with the app's module registry, and it declares no dependencies on other modules.

## Key parts

- **Manifest and wiring** (`module.ts`, `routes.ts`, `response-schemas.ts`, `index.ts`, `enums.ts`)
  - `module.ts` registers the module with the registry (`AppModule`).
  - `routes.ts` maps each path to a lazy-loaded view and the permission rule the router guard checks. A read-only role can see the list and logs but cannot create or edit.
  - `response-schemas.ts` selects the backend operations that `openapi.yaml` attributes to `webhooks`.
  - `index.ts` is the public barrel that sibling modules import from.
  - `enums.ts` re-exports generated `@api` enums, because `.vue` files may not import `@api` directly.
- **Views** (`views/`)
  - `WebhooksList.vue`: paginated search with a `DataTable`.
  - `WebhookCreate.vue`: create form, then a one-time secret reveal modal, then navigation to the new record.
  - `WebhookEdit.vue`: edits plain fields only (`url`, `description`, `eventTypes`).
  - `WebhookTarget.vue`: the detail page. Its enable/disable, rotate secret, remove secret and delete buttons each show only when the record's own `actions` flag allows them.
  - `WebhookDeliveries.vue`: the delivery log, with filters and page kept in the route query string.
- **Components** (`components/`)
  - `WebhookDeliveriesFilters.vue`: the filter bar, table and pager. It is presentational. It emits `search` and renders only from props.
  - `SubscriptionStatusChip.vue`: the single place that defines the status chip's wording and colour.
- **State** (`store.ts`, `badge-store.ts`, `composables/use-auto-disabled-badge.ts`)
  - `store.ts` is the `useWebhooksStore` Pinia store. It builds two `useStructureCrudApi` instances (subscriptions, and deliveries as read and replay only) and adds hand-written actions for one-time plaintext secrets.
  - `badge-store.ts` is deliberately separate. It holds only the nav-badge count, so the shell's entry chunk does not pull in the generated schemas.
  - `use-auto-disabled-badge.ts` supplies that count: the number of auto-disabled subscriptions. It loads only for viewers who may read subscriptions.
- **Domain helpers** (`domain/`)
  - `subscription-status.ts` separates the three states: enabled, paused by hand, and auto-disabled by the failure guard. It also converts between wire fields, status values and list filters.
  - `event-options.ts` turns the server's event catalogue into UI decisions. Whether an event can be subscribed to comes from the server's `actions.subscribe` flag.
- **Validation and types** (`schemas.ts`, `types.ts`)
  - `schemas.ts` holds the Zod form schemas. Error messages are i18n thunks that resolve at parse time, and limits come from `@api/schemas`.
  - `types.ts` holds view-only types.
- **Tests** (`tests/`)
  - Vitest specs cover the store, schemas, i18n, routes, status and event helpers, record targets, the badge, and the views.
  - Co-located Cypress specs in `tests/e2e/` cover a11y, role access, failure actions and the main flows.

## How it connects

- The dependency graph links it to the repository root, `src/infrastructure/http/`, `src/infrastructure/utils/` and `src/modules/account/views/`.
- The source here only supports a few of those links. The store tests mock `orvalMutator`, which the store's requests go through, and the store builds on `@guebbit/vue-toolkit` and the generated `@api` client.
- The documented sources don't explain the links to `infrastructure/utils` and `account/views`, so this page does not describe them.
- The module manifest declares no dependencies on other modules. Other modules reach webhooks only through the `index.ts` barrel.
- `WebhookDeliveriesFilters.vue` follows the same split as `src/modules/observability/components/AdminAuditTab.vue`.
- The audit log and notification bell read the module's record-target declaration through the kernel registry. `WebhookTarget.vue` links to the audit log, filtered on the subscription, only for callers who hold `read:AuditLog`.

## Where to start

- `module.ts` and `routes.ts` show what the module registers and which screen needs which permission.
- `store.ts` is the core of the data flow, including how one-time secrets are handled. Then read `views/WebhookTarget.vue` to see how the server's `actions` flags and the status helpers drive the UI.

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
- `src/modules/webhooks/badge-store.ts` — A small Pinia store that holds only the count shown on the webhooks nav badge: how many webhook subscriptions the failure guard has auto-disabled. It is separate from the CRUD store (`store.ts`) on purpose. The badge accessor runs in the shell's entry chunk, and the CRUD store pulls in the generated schemas, which must stay in the webhooks route chunk.
- `src/modules/webhooks/components/SubscriptionStatusChip.vue` — A small Vue component that renders a webhook subscription's status as a single chip: enabled, paused by hand, or auto-disabled by the failure guard. The wording and colour are defined here so the list and detail views cannot drift apart.
- `src/modules/webhooks/components/WebhookDeliveriesFilters.vue` — The webhook delivery log's filter bar, table and pager in one component. It keeps the filter form's local state and turns it into a `search` emit. It renders only from props the parent passes back in and never fetches anything itself. It follows the same split as `src/modules/observability/components/AdminAuditTab.vue`.
- `src/modules/webhooks/composables/use-auto-disabled-badge.ts` — Provides the count shown on the webhooks nav entry: the number of webhook subscriptions the failure guard has automatically disabled, which only a person can re-enable. The count comes from the subscriptions list's own total and is only loaded for a viewer who may read subscriptions. It refreshes on the shared badge triggers.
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
- `src/modules/webhooks/tests/record-targets.spec.ts` — A Vitest spec that checks the `webhooks` module declares the staff page for each record type it owns. It reads the declaration the way the audit log and notification bell do: through the kernel registry, with only this module installed.
- `src/modules/webhooks/tests/routes.spec.ts` — A Vitest spec that pins the `meta.access` and `meta.can` values declared by every route in the webhooks module. It checks the module's raw route records by name, with no resolved router, locale prefix, or app bootstrap. A route that quietly loses `meta.access` looks the same as a public one, so the expected values are written out explicitly rather than derived. It checks that the declarations exist. The router spec separately checks that enforcement is attached.
- `src/modules/webhooks/tests/schemas-i18n.spec.ts` — Unit test proving that the webhooks module's Zod schema and its locale dictionaries agree: validation messages follow the active locale, re-resolving at parse time. The general mechanism is tested once, with an invented schema, in `tests/cross-cutting/schemas-i18n.spec.ts`. This file covers the webhooks-specific part and lives with the domain. It runs against the real vue-i18n instance instead of a mocked `t`, because a mock would still pass if a message were frozen in the wrong language.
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

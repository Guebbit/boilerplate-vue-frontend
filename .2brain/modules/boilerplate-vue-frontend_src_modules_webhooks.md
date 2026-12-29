---
tags:
  - 2brain
  - 2brain/module
  - project/boilerplate-vue-frontend
type: module
module: src/modules/webhooks/
files: 19
updated: 2026-12-29T06:25:32.558666+00:00
---

# src/modules/webhooks/

## Purpose

The `webhooks` module manages webhook subscriptions (who is notified of what, plus the signing-secret ring) and the delivery log. It provides the routes, views, store, form schemas and nav badge for these screens. It registers itself with the app's module registry through `module.ts`. The manifest declares no dependencies, and the module never imports the backend modules that publish the events.

## Key parts

- **Manifest and wiring**
  - `module.ts` registers the routes, nav entries, audit-log target, response schemas and locale loaders as an `AppModule`.
  - `routes.ts` pairs each path with a lazy-loaded view and a permission rule. Each screen asks for the specific action it needs, so a read-only role can see the list and logs but can't create or edit.
  - `response-schemas.ts` declares the response-envelope validation rows for operations that `openapi.yaml` attributes to `webhooks`.
  - `index.ts` is the public barrel. It lists everything sibling modules may import.
  - `enums.ts` re-exports runtime enums from `@api`, because `.vue` files can't import `@api` directly.
- **State**
  - `store.ts` (`useWebhooksStore`) wraps two `useStructureCrudApi` instances: subscriptions with full CRUD except create, and deliveries as read and replay only. It also holds the event catalogue and some hand-written actions. A main reason it exists is to keep plaintext secrets out of cached state.
  - `badge-store.ts` is a tiny separate store that holds only the auto-disabled count. This keeps the generated schemas out of the shell's entry chunk.
  - `composables/use-auto-disabled-badge.ts` supplies the nav badge count: the number of subscriptions the failure guard has auto-disabled. It reads the total from the subscriptions list's own total and only fetches for viewers allowed to read subscriptions. It refreshes on the shared badge triggers.
- **Domain logic**
  - `domain/subscription-status.ts` is the single place that distinguishes the three states: enabled, paused by hand (`disabledAt`), and auto-disabled (`autoDisabledAt`). It also converts between wire fields, status values and server list filters.
  - `domain/event-options.ts` has pure helpers for the events field: which events can be picked (from each catalogue entry's `actions.subscribe`), how a pick is normalised, and when the form locks.
  - `schemas.ts` holds the Zod form schemas. Error messages are lazy i18n thunks, and the length limits and `https://` pattern come from `@api/schemas`.
  - `types.ts` holds view-only types that wire views to presentational components.
- **Views** (`views/`)
  - `WebhooksList.vue` is the searchable list with a status filter, a `DataTable`, and row actions.
  - `WebhookCreate.vue` is the creation form. It shows the new signing secret once in a reveal modal, then redirects to the detail page.
  - `WebhookEdit.vue` edits `url`, `description` and `eventTypes`. Secret-ring actions and the on/off switch are left to the detail page.
  - `WebhookTarget.vue` is the read-only detail page. It offers enable/disable, secret rotate/show/remove, and delete, each shown only when the record's own `actions` flag allows it.
  - `WebhookDeliveries.vue` is the delivery log. It keeps filters and page in the query string so views can be bookmarked or shared, which is why it is a route rather than a tab.
- **Components** (`components/`)
  - `SubscriptionStatusChip.vue` defines the status wording and colour in one place, so the list and detail views can't drift apart.
  - `WebhookDeliveriesFilters.vue` is the filter bar, table and pager. It emits `search` and renders only from props, so it never fetches. It follows the same split as `admin/components/AdminAuditTab.vue`.

## How it connects

- The graph links this module to `src/infrastructure/utils/` and `src/modules/account/views/`. The provided documentation doesn't say which symbols are used from either, so no further detail is claimed here.
- The module has no declared module dependencies. Other modules reach it only through the `index.ts` barrel.
- It mirrors the `admin/components/AdminAuditTab.vue` pattern for its deliveries filter component.
- It plugs into the app shell through the module registry (routes, nav, audit target, response schemas, locales). The shell's entry chunk only touches the lightweight badge store and composable.

## Where to start

- `module.ts`, then `routes.ts`, to see what the module registers and which permission each screen needs.
- `domain/subscription-status.ts`, to learn the three-state model that the list, detail and badge all rely on.

## Connected modules
```mermaid
flowchart LR
    m_src_modules_webhooks["src/modules/webhooks/"]
    m_src_infrastructure_utils["src/infrastructure/utils/<br/>23 files"]
    m_src_modules_account_views["src/modules/account/views/<br/>14 files"]
    m_src_modules_webhooks --- m_src_infrastructure_utils
    m_src_modules_webhooks --- m_src_modules_account_views
    style m_src_modules_webhooks stroke-width:3px
```

[[boilerplate-vue-frontend_src_infrastructure_utils|src/infrastructure/utils/]] · [[boilerplate-vue-frontend_src_modules_account_views|src/modules/account/views/]]

## Files
- `src/modules/webhooks/badge-store.ts` — A small Pinia store that holds only the count shown on the webhooks nav badge: how many webhook subscriptions the failure guard has auto-disabled. It is separate from the CRUD store in `store.ts` so the shell's entry chunk, which runs the badge accessor, doesn't pull in the generated schemas. Those schemas must stay in the webhooks route chunk.
- `src/modules/webhooks/components/SubscriptionStatusChip.vue` — A small Vue component that renders a webhook subscription's status as a single chip: enabled, paused by hand, or auto-disabled by the failure guard. The wording and colour are defined here so the list and detail views cannot drift apart.
- `src/modules/webhooks/components/WebhookDeliveriesFilters.vue` — The webhook delivery log's filter bar, table, and pager in one component. It owns the filter form's local state and turns it into a `search` emit. Everything else renders from props the parent feeds back, so the component never fetches data itself. It follows the same split as `admin/components/AdminAuditTab.vue`.
- `src/modules/webhooks/composables/use-auto-disabled-badge.ts` — Provides the count shown on the webhooks nav entry's badge. The count is the number of webhook subscriptions the failure guard has automatically disabled, which only a person can re-enable. The composable reads the total from the subscriptions list's own total. It only does this for a viewer who is allowed to read subscriptions, and it refreshes on the shared badge triggers.
- `src/modules/webhooks/domain/event-options.ts` — Pure helpers behind the webhook "events" field. They decide which events can be picked, how a pick is normalised, and when the form must lock. Whether an event can be picked comes from `actions.subscribe` on each catalogue entry, which the server sets. The client does not re-derive the read rule.
- `src/modules/webhooks/domain/subscription-status.ts` — Single place where a webhook subscription's three states are distinguished. The server stores `disabledAt` and `autoDisabledAt` (set only when its failure guard disabled the subscription) and derives `enabled`. The UI treats these as three states, because "paused by hand" and "switched off after repeated failures" call for different responses from the user. This file converts between wire fields, status values, and server list filters.
- `src/modules/webhooks/enums.ts` — Re-exports runtime enum constants from the generated API (`@api`) so the webhooks module's templates can branch on them. A `.vue` file may not import `@api` itself, so the enums go through this file, and the module barrel republishes them.
- `src/modules/webhooks/index.ts` — Public barrel for the `webhooks` module. It lists everything sibling modules are allowed to import from webhooks, so they don't need to reach into internal paths. Unused exports are tolerated on purpose, because a missing export would push the next author to copy the logic.
- `src/modules/webhooks/module.ts` — Module manifest for webhooks. It registers the module's routes, navigation entries, audit-log target, response schemas and locale loaders with the app's module registry (`AppModule`). The module manages webhook subscriptions (who is notified of what, the signing secret ring) and the delivery log. It has no dependencies, and it never imports the backend modules that publish the events.
- `src/modules/webhooks/response-schemas.ts` — Declares the response-schema rows for the `webhooks` backend module. It selects every operation that `openapi.yaml`'s `x-module` stamps attribute to `webhooks`. This lets the module register its own response-envelope validation.
- `src/modules/webhooks/routes.ts` — Route table for the webhooks module. Each record pairs a path with a lazy-loaded view and the permission rule the router guard checks. Each screen declares the specific action it needs, so a read-only role can see the list and logs but can't create or edit subscriptions.
- `src/modules/webhooks/schemas.ts` — Zod validation schemas for the webhook subscription form. Error messages are i18n thunks (`error: () => translate(...)`), so they resolve when the schema is parsed rather than when it is defined. Length limits and the `https://` pattern come from the generated API contract (`@api/schemas`).
- `src/modules/webhooks/store.ts` — Pinia store (`useWebhooksStore`) for webhook subscriptions, their delivery log, and the event catalogue. It wraps two `useStructureCrudApi` instances (subscriptions: full CRUD except create; deliveries: read and replay only) and adds hand-written actions for cases the generic shape doesn't fit. Its main reason for existing is to keep plaintext secrets out of the store's cached state.
- `src/modules/webhooks/types.ts` — Holds view-only types for the webhooks module. These types wire a view to a presentational component. They are not part of the API contract (`@types`) and are not the store's own state.
- `src/modules/webhooks/views/WebhookCreate.vue` — The page for creating a webhook subscription. It renders a form (URL, description, event types) and submits it through the webhooks store. On success it shows the newly minted signing secret once in a reveal modal, then sends the visitor to the new subscription's detail page.
- `src/modules/webhooks/views/WebhookDeliveries.vue` — Delivery log page for the webhooks module. It connects the store's paginated deliveries search to the `WebhookDeliveriesFilters` component. It keeps the current filters and page in the route's query string, so a filtered view (such as failed deliveries for one subscription) can be bookmarked or shared. It is its own route rather than a tab for that reason.
- `src/modules/webhooks/views/WebhookEdit.vue` — Edit page for a webhook subscription. It loads the record by route `id` and shows a form for `url`, `description` and `eventTypes`. Secret-ring actions and the on/off switch are deliberately left to the detail page. The page renders inside `ItemDetailLayout` with a hero and an aside summary card.
- `src/modules/webhooks/views/WebhookTarget.vue` — Read-only detail page for a single webhook subscription. It loads the record by route `id`, shows its fields and status, and offers the actions the server would accept: enable/disable, secret-ring management (rotate, show, remove) and delete. Each button appears only when the record's own `actions` flag allows it.
- `src/modules/webhooks/views/WebhooksList.vue` — Webhook subscriptions list/search page. It connects the webhooks store's paginated search to a filter form (status select and page size) and a `DataTable`. Each row has view, edit and delete actions. The component is named `WebhooksListPage`, declared in a separate plain `<script>` block because `<script setup>` can't set a name.

---
[[boilerplate-vue-frontend_INDEX|← boilerplate-vue-frontend index]]

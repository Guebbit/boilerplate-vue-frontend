---
source: src/modules/webhooks/views/WebhooksList.vue
source_sha256: 74240b808412440428f9b47f9b12849f7bf177bdb23e454dc58ba419bdb78772
context_sha256: 1bd0e9b388f82efcfa7980f12b0218338f14c74d67a450b11f57ff19b2b5d6e4
generated_at: 2026-12-14T11:26:10.609488+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhooksList.vue

## Purpose
Webhook subscriptions list/search page (component name `WebhooksListPage`). It connects the webhooks store's paginated search to a filter form and a `DataTable`. Each row has view, edit and delete actions.

## Key elements
- **Two script blocks.** A plain `<script>` sets `name: 'WebhooksListPage'`, which `<script setup>` can't declare. This gives devtools and `<KeepAlive>` a stable name.
- **Store wiring.** The page takes `watchSubscriptionsSearch` and `deleteSubscription` from `useWebhooksStore()`. It takes the filters, page items, current page, page size, page total and loading flag as refs through `storeToRefs`.
- **`statusOptions`.** A computed list for the status select. The options are any (value `null`), `enabled`, `paused` and `auto-disabled`. They are re-translated when the locale changes. "Any" uses `null` because Vuetify treats an `undefined` item value as "use the title".
- **`statusChoice`.** Built with `useAnyFilterChoice`. It maps the three-state status onto two server filters, `enabled` and `autoDisabled`. It reads with `statusOfFilter` and writes with `filterOfStatus`, clearing both fields first.
- **`tableHeaders`.** Computed, localized columns: id, url, description, eventTypes, enabled, createdAt, and a synthetic `actions` column.
- **`useListUrlState`.** Syncs the filters, page and page size to the URL. The URL params are `enabled` and `autoDisabled` (boolean) and `sort` (string). It returns `syncUrl`.
- **`watchSubscriptionsSearch({ onError })`.** Returns `search` and `searchError`. Failed searches show as toasts through `notifyErrorMessages`. `searchError` switches the table's empty text between "load failed" and "no data".
- **`useListSearch`.** Provides `handleSearch` and `handleReset`. Both restart from the first page, and `syncUrl` runs when a search is applied.
- **`sortableKeys` and `useServerSort`.** `sortableKeys` comes from `sortFieldsOf(WebhookSubscriptionSortItem)`, so only API-sortable columns can be sorted. `useServerSort` stores the sort state in `filters.sort` and calls `handleSearch` when it changes.
- **`useBlockingError` and `useRowActions`.** `useBlockingError` holds `rowActionError`, shown in an `InlineErrorAlert` above the table. `useRowActions` supplies `runConfirmed`.
- **`handleDelete(subscription)`.** Runs `runConfirmed` with a confirm dialog, then `deleteSubscription(id)`, then a success toast. A failure goes to `rowActionError`.
- **`rowActionSize`.** From `useTouchFriendlySize`. It is `small` on desktop and larger on touch-sized viewports.
- **Template.**
  - A filter card holds the status select (`data-test="filter-enabled"`), `PageSizeSelect`, `ListSearchActions` and a "create" button linking to the `WebhookCreate` route.
  - The `DataTable` has custom slots for `description` (falls back to `EMPTY_VALUE`), `eventTypes` (chips), `enabled` (`SubscriptionStatusChip`), `createdAt` (`formatDate`) and `actions`.
  - The actions slot has view (`data-test="row-view"`), edit (`row-edit`) and delete (`row-delete`) buttons. View links to `WebhookTarget` and edit to `WebhookEdit`, both with the row id. Edit and delete render only when `item.actions.update` / `item.actions.delete` are truthy. The view and edit buttons use per-row `aria-label`s that include the URL.

## Relationships
- **`src/modules/webhooks/store.ts` (`useWebhooksStore`)** supplies all state and the search and delete actions.
- **`src/modules/webhooks/domain/subscription-status.ts`** supplies `SubscriptionStatus`, `statusOfFilter` and `filterOfStatus`. These translate between the status select and the `enabled`/`autoDisabled` filters.
- **`src/modules/webhooks/enums.ts`** supplies `WebhookSubscriptionSortItem`, which determines the sortable columns.
- **`src/modules/webhooks/components/SubscriptionStatusChip.vue`** renders each row's status from the subscription (`:subscription="item"`).
- **`src/modules/webhooks/tests/webhooks-list-view.spec.ts`** is the view's spec file.
- Shared UI and infrastructure helpers, such as `DataTable`, `ListPagination`, `useListSearch` and `notifyErrorMessages`, come from `@/ui/*` and `@/infrastructure/*`.

## Notes
- Delete is the only write action. Its errors show in an inline alert above the table, because the confirm dialog has closed by the time the request answers. Search failures stay as toasts.
- `ListPagination` is imported in the visible part of the file, but its use isn't visible in the part shown here.
- The filter select triggers `handleSearch` on `@update:model-value`. The form also submits through `handleSearch`.

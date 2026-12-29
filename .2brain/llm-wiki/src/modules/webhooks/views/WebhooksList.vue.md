---
source: src/modules/webhooks/views/WebhooksList.vue
source_sha256: 0a220e947befde817d5989ac04b7c3e106db313931b13fb25bf1d8aaf699aa21
context_sha256: 5ae8547c406c8118596841a1a0a1c0c0fb37d8a8617974bdcf187000878c404a
generated_at: 2026-12-29T06:13:43.814522+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhooksList.vue

## Purpose
Webhook subscriptions list/search page. It connects the webhooks store's paginated search to a filter form (status select and page size) and a `DataTable`. Each row has view, edit and delete actions. The component is named `WebhooksListPage`, declared in a separate plain `<script>` block because `<script setup>` can't set a name.

## Key elements
- **`statusOptions`**: computed, localized options for the status select: any (`null`), `enabled`, `paused`, `auto-disabled`. The "any" value is `null` because Vuetify treats an `undefined` item value as "use the title".
- **`statusChoice`**: built with `useAnyFilterChoice`. It maps the single status select onto two server filters, `enabled` and `autoDisabled`, using `statusOfFilter` and `filterOfStatus`.
- **`tableHeaders`**: computed, localized columns (id, url, description, eventTypes, enabled, createdAt, actions). `actions` is marked `synthetic` because it reads no row field.
- **`useListUrlState`**: syncs filters, page and page size to the URL. Typed params are `enabled` and `autoDisabled` (boolean) and `sort` (string). It exposes `sync` as `syncUrl`.
- **`watchSubscriptionsSearch`**: store function returning `search` and `error`. Search failures are shown as toasts through `notifyErrorMessages`.
- **`useListSearch`**: provides `handleSearch` and `handleReset`. Both restart from the first page and call `syncUrl` through `onApplied`.
- **`sortableKeys` and `useServerSort`**: server-side sorting. The sortable columns come from `sortFieldsOf(WebhookSubscriptionSortItem)`, and the sort state lives in `filters.sort`. Other headers stay inert.
- **`useBlockingError`**: provides `rowActionError`, rendered above the table in an `InlineErrorAlert`.
- **`useRowActions`**: provides `runConfirmed`, a confirm, then write, then toast pipeline. Failures go to `rowActionError`.
- **`handleDelete`**: confirms with the subscription URL, calls the store's `deleteSubscription(id)`, then shows a success message.
- **`rowActionSize`**: from `useTouchFriendlySize`. Row buttons are small on desktop and larger on narrow screens.
- **Template**: a filter card (status select, `PageSizeSelect`, `ListSearchActions` with a "create" link to `WebhookCreate`), the error alert, and the `DataTable`. Custom cell slots cover description (falls back to `EMPTY_VALUE`), event types, status, created date and actions.
  - Event-type chips come from `shownEventTypes`. A `*` value is shown as the "all" label.
  - Row actions link to `WebhookTarget` (view) and to `WebhookEdit` (edit). The edit button is shown only when `item.actions.update` is truthy.

## Relationships
- `src/modules/webhooks/store.ts` (`useWebhooksStore`): supplies the state refs (filters, page items, placeholder flag, page current/size/total, total items, loading), plus `watchSubscriptionsSearch` and `deleteSubscription`.
- `src/modules/webhooks/components/SubscriptionStatusChip.vue`: renders the status cell, taking the row as `subscription`.
- `src/modules/webhooks/domain/subscription-status.ts`: `statusOfFilter`, `filterOfStatus` and the `SubscriptionStatus` type, used for the status filter.
- `src/modules/webhooks/domain/event-options.ts`: `shownEventTypes`, used to render the event-type chips.
- `src/modules/webhooks/enums.ts`: `WebhookSubscriptionSortItem`, which defines the sortable columns.
- `src/modules/webhooks/tests/webhooks-list-view.spec.ts`: the view's spec. The template exposes `data-test` hooks such as `filter-enabled`, `row-view`, `row-edit` and `webhooks-list-row-action-error`.
- Shared UI and infrastructure (not graph neighbors): `DataTable`, `ListPagination`, `PageSizeSelect`, `ListSearchActions` and `InlineErrorAlert`, plus composables from `@/ui/composables` and utilities from `@/infrastructure/utils`. `ListPagination` is imported, but no use of it appears in the visible part of the file.

## Notes
- The table shows an empty list when a search failed and the store's data is still placeholder (`searchError && isPlaceholder`). On error, `total` is `undefined` and the empty text reads "load failed".
- Delete errors and search errors are handled differently. Delete errors block in place through `rowActionError`. Search errors are ambient toasts, and the file's comment points to `docs/understand/request-flow.md`.
- Filter changes in the status select call `handleSearch` immediately through `@update:model-value`. The form's submit also calls `handleSearch`.

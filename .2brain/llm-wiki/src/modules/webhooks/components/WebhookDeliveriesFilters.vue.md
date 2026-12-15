---
source: src/modules/webhooks/components/WebhookDeliveriesFilters.vue
source_sha256: 6baab0040e245908f37fd1aa049748fbebca3c96219f54102e310dacdf3e5280
context_sha256: 74a8cdd9a4b1513e2c9a620eefd436037ee6f1d3eb0fd96704c4027ded85a6a3
generated_at: 2026-12-14T11:19:00.033899+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/components/WebhookDeliveriesFilters.vue

## Purpose
The webhook delivery log's filter bar, table and pager in one component. It keeps the filter form's local state and turns it into a `search` emit. It renders only from props the parent passes back in and never fetches anything itself. It follows the same split as `src/modules/observability/components/AdminAuditTab.vue`.

## Key elements
- **Props**: `deliveries`, `total`, `pages`, `loading`, `subscriptions`, `replayingIds` (a `Set<string>` of deliveries with a replay in flight), and optional `initialFilters`.
- **Emits**:
  - `search(filters: WebhookDeliveryFilters)`
  - `replay(id)`
  - `refresh()`
- **`filters`**: a `reactive` form state with `subscriptionId`, `status` and `page`. It is seeded once from `initialFilters`, so deep links open with a filter already applied. `page` defaults to 1.
- **`subscriptionOptions` / `subscriptionChoice`**: select options made of an "all" row plus one row per subscription, labelled by URL. The "all" value is `null` rather than `undefined`, because Vuetify would treat `undefined` as "use the title". `useAnyFilterChoice` maps that `null` to an absent filter.
- **`statusOptions` / `statusChoice`**: the same pattern, built from the `WebhookDeliveryStatus` enum with localized labels.
- **`tableHeaders`**: computed, localized `DataTable` headers. They cover created-at, subscription, event type, event id, attempt, status, response code, duration, error, next attempt, and a synthetic `actions` column.
- **`subscriptionLabel`**: resolves a subscription id to its URL, and falls back to the raw id if the subscription is not in the cache.
- **`subjectLink`**: builds a router link to the record that a delivery's event concerns. It uses `eventTargetRouteOf(eventType)`, `linkIfRouted`, `canAccess` against the session, and `routerLinkI18n`. It returns `undefined` when:
  - the row has no `subjectId`;
  - the event family has no page;
  - the route is missing from the build;
  - the visitor is not allowed to enter it.
- **`statusLabel` / `statusColor`**: the chip label, plus a color that is `success` for `succeeded`, `error` for `exhausted`, and `secondary` otherwise.
- **`handleSearch`**: resets `page` to 1 and emits `search` with a copy of the filters.
- **`handlePageChange`**: sets `page` and emits `search`.
- **Template**:
  - A card with a `<form>` holding the two selects. Each select calls `handleSearch` on `update:model-value`.
  - A Search submit button, disabled while loading, and a Refresh button that emits `refresh`.
  - A `role="status"` "showing X of Y" line.
  - A `DataTable` with per-column slots. The `eventType` slot renders a `RouterLink` to the subject when `subjectLink` returns one.
  - The part of the template after the `eventType` slot is not visible in the provided content.

## Relationships
- **`src/modules/webhooks/types.ts`** is imported for `WebhookDeliveryFilters`, the shape of the form state and of the `search` payload.
- **`src/modules/webhooks/enums.ts`** is imported for `WebhookDeliveryStatus`, which drives the status options, labels and chip colors.
- **`src/modules/webhooks/views/WebhookDeliveries.vue`** is the parent. It handles `search`, `replay` and `refresh`, does the fetching and URL query sync, and feeds back `deliveries`, `total`, `loading`, `subscriptions` and `replayingIds`. It can pass `initialFilters`.
- **`src/modules/webhooks/tests/webhook-deliveries-rows.spec.ts`** is in the component's neighborhood. It most likely tests the table rows, but the file content shown does not confirm that.
- **`src/modules/webhooks/index.ts`** is a neighbor in the module graph. The visible code does not show how it relates to this component.
- Shared dependencies outside the module:
  - `DataTable`
  - `ListPagination`
  - `useAnyFilterChoice`
  - `@/kernel` route helpers
  - the session store
  - `@types` (`WebhookDelivery`, `WebhookSubscription`)

## Notes
- Every select change triggers a search immediately, in addition to the Search button.
- A new search always goes back to page 1, because the old page number belongs to the previous filter set.
- `initialFilters` is read once, and the `vue/no-setup-props-reactivity-loss` lint rule is deliberately disabled for it. Later changes to the prop do not update the form.
- The parent owns replay state through `replayingIds`, and this component only reads it.
- The refresh button asks the parent to re-read past the one-hour cache. The parent keeps the filters and page it already holds.

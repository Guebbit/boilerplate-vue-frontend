---
source: src/modules/webhooks/views/WebhookDeliveries.vue
source_sha256: 797729e7715e53f578da29bf81223beb3bc52c54caffe81ba29fe75443e9deb0
context_sha256: eed90338a6d7ac821c59914c71cbbce8a9d599a0ca5ae32a446e28309923a1a0
generated_at: 2026-12-14T11:25:08.683975+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookDeliveries.vue

## Purpose
Delivery log page for the webhooks module. It connects the webhooks store's paginated delivery search to the `WebhookDeliveriesFilters` component. It keeps the current filters and page in the route query string, so a filtered view can be bookmarked or shared. That is why it is its own route and not a tab.

## Key elements
- **Component name block**: a separate `<script>` block sets `name: 'WebhookDeliveriesPage'`, because `<script setup>` cannot declare a name. The name is used by devtools and `<KeepAlive>`.
- **`onMounted`**: calls `fetchAllSubscriptions()`. Failures go to `useAmbientError()` and show as a toast. The subscriptions fill the filter dropdown.
- **`useListUrlState`**: binds `deliveryFilters` and `deliveryPageCurrent` to the URL. Its `params` are `subscriptionId` (string) and `status`, which is limited to the `WebhookDeliveryStatus` values, so a hand-edited status is ignored. It hydrates the store on call. `sync` is exposed as `syncUrl`.
- **`initialFilters`**: a `WebhookDeliveryFilters` snapshot of the store's filters and page, taken once after hydration. It seeds the filter bar.
- **`watchDeliveriesSearch({ onError })`**: returns `search`. It is bound to the store's filters and pagination, and errors are reported as toasts through `notifyErrorMessages`.
- **`handleSearch(filters)`**: writes `subscriptionId` and `status` into `deliveryFilters`, sets `deliveryPageCurrent`, calls `syncUrl()`, then calls `search()`.
- **`handleRefresh`**: calls `search(true)`, which re-reads the same page past the cache.
- **`replayingIds`**: a reactive `Set<string>` of deliveries with a replay in flight. It lets only that row show a spinner.
- **`handleReplay(id)`**: adds the id to `replayingIds`, calls the store's `replayDelivery`, and toasts success (`webhook-deliveries-page.success-replay`) or the error. The id is removed in `finally`.
- **Initial load**: a top-level `void search()` runs the first search with the URL's filters.
- **Template**: a single `#webhook-deliveries-page` div around `WebhookDeliveriesFilters`. It receives the deliveries, totals, loading flag, subscriptions, `replaying-ids` and `initial-filters`. It handles the `search`, `replay` and `refresh` events.

## Relationships
- **`src/modules/webhooks/store.ts` (`useWebhooksStore`)**: supplies the actions `fetchAllSubscriptions`, `watchDeliveriesSearch` and `replayDelivery`. It also supplies the state: `subscriptionsList`, `deliveryFilters`, `deliveryPageCurrent`, `deliveryPageItemList`, `deliveriesPageTotal`, `deliveriesTotalItems` and `loadingDeliveries`.
- **`src/modules/webhooks/components/WebhookDeliveriesFilters.vue`**: the only rendered child. It shows the filter bar and delivery list and emits search, replay and refresh events.
- **`src/modules/webhooks/types.ts`**: provides the `WebhookDeliveryFilters` type.
- **`src/modules/webhooks/enums.ts`**: provides `WebhookDeliveryStatus`, which restricts the URL `status` parameter.
- **`src/modules/webhooks/tests/webhook-deliveries-refresh.spec.ts`**: a test file related to this page in the graph. Its contents are not shown here.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file does not import or use it directly.
- Other imports: `useNotificationsStore` from `@guebbit/vue-toolkit`, `notifyErrorMessages`, `useAmbientError`, `useListUrlState` and `vue-i18n`.

## Notes
- Search errors are shown as toasts through `notifyErrorMessages`. Ambient (background) read errors use `useAmbientError`.
- Replay does not re-fetch. The store's `replayDelivery` updates the cache in place.
- `initialFilters` is not reactive. It is a one-time snapshot of the store state after URL hydration.
- The initial `search()` call has an ESLint floating-promise suppression, because the toolkit's watch-search reports failures through `onError`.
- Per-row replay spinners come from `replayingIds`, so the table is not blocked by the store's `loadingDeliveries`.

---
source: src/modules/webhooks/views/WebhookDeliveries.vue
source_sha256: e333782317c27c3bdc8e4fe3a310f6df5cd214750e975d91526fc5c719a6a45c
context_sha256: eed90338a6d7ac821c59914c71cbbce8a9d599a0ca5ae32a446e28309923a1a0
generated_at: 2026-12-29T06:12:56.012108+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookDeliveries.vue

## Purpose
Delivery log page for the webhooks module. It connects the store's paginated deliveries search to the `WebhookDeliveriesFilters` component. It keeps the current filters and page in the route's query string, so a filtered view (such as failed deliveries for one subscription) can be bookmarked or shared. It is its own route rather than a tab for that reason.

## Key elements
- **Component name block**: a plain `<script>` block that sets `name: 'WebhookDeliveriesPage'`. `<script setup>` cannot declare a name itself.
- **Store wiring**: actions `fetchAllSubscriptions`, `watchDeliveriesSearch` and `replayDelivery`. It reads state through `storeToRefs`: `subscriptionsList`, `deliveryFilters`, `deliveryPageCurrent`, `deliveryPageItemList`, `deliveriesArePlaceholder`, `deliveriesPageTotal`, `deliveriesTotalItems` and `loadingDeliveries`.
- **`onMounted`**: loads all subscriptions, which the filter's subscription dropdown uses. Failures go to `useAmbientError()` as a toast.
- **`useListUrlState`**: syncs `deliveryFilters` and the current page with the URL. It declares `subscriptionId` as a string and `status` as one of the `WebhookDeliveryStatus` values, so a hand-edited status is ignored. It hydrates the store filters when called. Its `sync` function is used as `syncUrl`.
- **`initialFilters`**: a snapshot of `subscriptionId`, `status` and page taken from the store after URL hydration. It is passed to the filter bar as its starting state.
- **`watchDeliveriesSearch`**: returns `search` and `error`. A failure is reported as a toast through `notifyErrorMessages`. It uses `staleTime: 0`, so cached results are never reused (retries change the rows).
- **`handleSearch(filters)`**: copies `subscriptionId` and `status` into the store filters, sets the page, calls `syncUrl()`, then calls `search()`.
- **`handleRefresh`**: calls `search(true)` to reload the same filters and page past the cache.
- **`replayingIds`**: a reactive `Set` of delivery ids being replayed. Only those rows show a spinner, instead of the whole table using `loadingDeliveries`.
- **`handleReplay(id)`**: adds the id to `replayingIds`, calls `replayDelivery`, then shows a success toast (`webhook-deliveries-page.success-replay`) or an error toast. The id is removed in `finally`.
- **Initial `void search()`**: runs the first search at setup time. The store already holds the URL's filters by then.

## Relationships
- **`../components/WebhookDeliveriesFilters.vue`**: the only rendered child. It receives the deliveries, `failed`, `total`, `pages`, `loading`, `subscriptions`, `replaying-ids` and `initial-filters` props. The page handles its `search`, `replay` and `refresh` events.
- **`../store.ts`**: `useWebhooksStore` supplies the state, the search and the replay and subscription actions.
- **`../types.ts`**: provides the `WebhookDeliveryFilters` type.
- **`../enums.ts`**: `WebhookDeliveryStatus` defines the allowed `status` values for URL parsing.
- **`../tests/webhook-deliveries-refresh.spec.ts`**: a test file related to this page in the dependency graph. The page's refresh behavior is the `handleRefresh` / `refresh` event path.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file does not import or use it directly.
- Other imports: `notifyErrorMessages` (`@/infrastructure/utils/errors.ts`), `useAmbientError`, `useListUrlState`, `useNotificationsStore` from `@guebbit/vue-toolkit`, and `vue-i18n`.

## Notes
- The page passes an empty list to the filters when `searchError` is set and `deliveriesArePlaceholder` is true. This hides placeholder rows after a failed search.
- Two error paths exist. Search and replay failures go through `notifyErrorMessages(addMessage, ...)`. The background subscriptions fetch goes through `useAmbientError`.
- The floating `void search()` carries an eslint-disable comment. The reason given is that the toolkit's search handles failures through `onError`.
- After a replay, no re-fetch happens. The store's `replayDelivery` updates the cache in place.

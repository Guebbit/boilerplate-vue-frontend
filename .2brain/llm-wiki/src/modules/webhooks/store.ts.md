---
source: src/modules/webhooks/store.ts
source_sha256: 03d8a7e1e023a398a62de7bc804ed11e2ef60740f690afd23ef7ef1070dd34d9
context_sha256: adb6f1c458205b608deb6a6da28367bf09188b25cac3018d44a0cbf6a0667f53
generated_at: 2026-12-24T23:43:22.484673+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/store.ts

## Purpose
Pinia store (`useWebhooksStore`, id `'webhooks'`) for webhook subscriptions, their delivery log, and the event catalogue that feeds the forms. It wraps two `useStructureCrudApi` instances (subscriptions: CRUD; deliveries: read and replay only) and adds hand-written actions for cases the generic shape doesn't cover. This matters most for one-time plaintext secrets, which must not be cached in store state.

## Key elements
- **`useWebhooksStore`**: the only export visible in the shown portion. It is a setup-style `defineStore`.
- **Subscriptions CRUD instance** (`resourceKey: 'webhooks-subscriptions'`, `staleTime: 0`):
  - `list` fetches up to `MAX_PAGE_SIZE`. This backfills the deliveries filter dropdown.
  - `search` is paginated and filters by `enabled`, `autoDisabled` and `sort`. Sort goes through `sortTokensOf` with `WebhookSubscriptionSortItem`.
  - `get`, `update` and `remove` map to the matching API calls.
  - Exposed under aliases such as `subscriptions`, `subscriptionsList`, `getSubscription`, `currentSubscription`, `fetchSubscription`, `watchSubscription`, `watchSubscriptionsSearch`, `updateSubscription`, `deleteSubscription`, `fetchAnySubscriptions`, plus pagination and loading state.
- **`createSubscription(data)`**: calls `createWebhookSubscription` inside `fetchAny`. It strips `secret` and `newSecret` before caching the record with `editRecord`. It returns the full response so the create view can show the one-time reveal.
- **`createSecret(id)`**: adds a new secret to the subscription's ring and uses the same scrub-and-cache pattern. It returns the response including `newSecret`.
- **`removeSecret(id, secretId)`**: calls the delete-secret route, which returns 204. It then re-fetches the subscription and caches it.
- **`enableSubscription(id)` / `disableSubscription(id)`**: call their own status routes and cache the returned subscription.
- **`writingSubscription`**: a computed flag that is true while a write-bucket request is in flight.
- **`writeSettings()`**: shared `fetchAny` options, `{ key: ['write', viewerId | 'guest'], forced: true }`.
- **Deliveries instance**: exposes `deliveries`, `deliveriesList`, `deliveryFilters`, loading state and pagination. `replayWebhookDelivery` and `listWebhookEvents` are imported for the rest of the store, but that part is not shown.
- **Filter types**: `SubscriptionFilters` and `DeliveryFilters` (`subscriptionId`, `status`).

## Relationships
- Consumed by the views `WebhookCreate.vue`, `WebhookEdit.vue`, `WebhookTarget.vue`, `WebhookDeliveries.vue` and `WebhooksList.vue`, and re-exported or wired through the module's `index.ts`.
- Tested by `store.spec.ts`. The create, edit and target-confirm-once specs cover the views' use of the store, especially the one-time secret handling.
- Depends on `@api` for all HTTP calls, `@api/schemas` for the page-size max, `@types` for the models, and `@guebbit/vue-toolkit` for `useStructureCrudApi` and `useAsyncAction`. It also uses the shared `queryClient`, `useSessionStore` (viewer id for the write key), and `sortTokensOf`. `translate` and `getErrorMessage` are imported, but the shown portion doesn't use them.

## Notes
- Never route secret-bearing responses through the generic `createOne`/`updateOne`, because they cache the API response verbatim. The scrub and `editRecord` run inside the `fetchAny` callback, not in a `.then` on its result, because `fetchAny` can return `undefined`.
- `staleTime: 0` is deliberate. Delivery activity changes a subscription's health (failure streak, auto-disable) without any edit, so cached copies would go stale unnoticed. Revalidation is expected to return a 304 when nothing changed.
- The write key includes the viewer id, so an in-flight one-time secret is never shared with the next user.
- `MAX_PAGE_SIZE` is the API's page-size ceiling, since no unpaginated endpoint exists. Tenants with more subscriptions than that won't see all of them in the deliveries filter dropdown.
- The module docblock points to `docs/modules/webhooks.md` for further detail.

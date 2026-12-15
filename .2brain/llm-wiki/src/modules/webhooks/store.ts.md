---
source: src/modules/webhooks/store.ts
source_sha256: cf352da98a29595e9ff9477a8de4d8a1e63212f09543eb34cdb8727f5af8dae9
context_sha256: adb6f1c458205b608deb6a6da28367bf09188b25cac3018d44a0cbf6a0667f53
generated_at: 2026-12-14T11:20:43.649566+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/store.ts

## Purpose
Pinia store (`useWebhooksStore`, id `'webhooks'`) for webhook subscriptions and their delivery log. It builds two `useStructureCrudApi` instances from `@guebbit/vue-toolkit`: subscriptions with CRUD minus the generic create, and deliveries with read and replay only. It also holds the hand-written actions that don't fit the generic shape, mainly the ones that handle one-time plaintext secrets.

## Key elements
- **`useWebhooksStore`**: the only export. It is a setup-style `defineStore`.
- **Subscriptions CRUD instance** (`resourceKey: 'webhooks-subscriptions'`, `staleTime: 0`)
  - It exposes the dictionary and list, `getRecord`, `addRecord`, `editRecord`, the selected id and record, filters, loading state, and paging.
  - It exposes `fetchList` (as `fetchAllSubscriptions`), `fetchOne`, `watchOne`, `watchList`, `updateOne`, `deleteOne` and `fetchAny`.
  - `list` fetches with the API's max page size. `search` maps `enabled`, `autoDisabled` and `sort` (through `sortTokensOf`) to the list endpoint. `get`, `update` and `remove` call the matching API functions.
- **`SubscriptionFilters` / `DeliveryFilters`**: filter shapes, not exported.
  - Subscription filters: `enabled`, `autoDisabled`, and a CSV `sort`.
  - Delivery filters: `subscriptionId` and `status`.
- **`MAX_PAGE_SIZE`**: set to `listWebhookSubscriptionsQueryPageSizeMax`. It is the "fetch everything" size, because there is no unpaginated endpoint.
- **`writeSettings()`**: returns `{ key: ['write', viewerId ?? 'guest'], forced: true }`. Writes get their own loading bucket, and `forced` bypasses the cache.
- **`createSubscription(data)`**: calls `fetchAny` with no cache key. Inside the call it strips `secret` and `newSecret`, caches the rest with `editRecord`, and returns the full response so the caller can show the secret once.
- **`createSecret(id)`**: does the same scrub-and-cache for rotation. It adds a secret to the subscription's ring and returns the response with the plaintext `newSecret`.
- **`removeSecret(id, secretId)`**: calls the delete-secret route, which answers 204 with no body. It then re-fetches the subscription and caches it.
- **`enableSubscription(id)` / `disableSubscription(id)`**: call dedicated status routes and cache the returned subscription.
- **`writingSubscription`**: a computed that is true while any `['write']` call is in flight.
- **Deliveries CRUD instance**: exposes the dictionary and list, filters, loading, and paging, plus a total-row count. The rest of that destructuring is not visible here. The file also imports `replayWebhookDelivery`, `listWebhookEvents`, `useAsyncAction`, `translate` and `getErrorMessage`.

## Relationships
- `src/modules/webhooks/index.ts` and the views (`src/modules/webhooks/views/WebhooksList.vue`, `WebhookCreate.vue`, `WebhookEdit.vue`, `WebhookTarget.vue`, `WebhookDeliveries.vue`) are the module's store consumers. `WebhookCreate.vue` is the one place the doc comments name explicitly: it shows the one-time secret modal from `createSubscription`'s return value.
- `src/modules/webhooks/tests/store.spec.ts`, `webhook-create-view.spec.ts`, `webhook-edit-view.spec.ts` and `webhook-target-confirm-once.spec.ts` test the store and the views that use it.
- It also imports from `@api` (the webhook endpoints and `WebhookSubscriptionSortItem`), `@api/schemas`, `@types`, `@/i18n`, and shared infrastructure modules for the session (the viewer id for write keys), the query client, sort-token parsing and error messages.

## Notes
- **Secrets must never be cached.** Create and rotate responses carry a plaintext secret. The generic `createOne`/`updateOne` would cache the raw response, so these actions are hand-written. The caller must not persist the returned secret beyond the reveal modal.
- **Scrub inside the call.** The scrub-and-cache runs inside the function passed to `fetchAny`, not in a `.then` on its result. `fetchAny` widens its return to `| undefined` for the cached path, and the cache-free create call never takes that path.
- **Viewer id in the write key.** It keeps an in-flight one-time secret from being shared with the next user's call.
- **`staleTime: 0`.** A subscription's health (failure streak, auto-disable) changes through deliveries, not edits. Every open and list read therefore re-asks the API, which returns a 304 if nothing changed.
- **Deliveries filter dropdown limit.** It is backed by `fetchAllSubscriptions`. A tenant with more subscriptions than the max page size will not see the rest there, and this is accepted as is.
- The file's header comment points to a webhooks module doc for background.

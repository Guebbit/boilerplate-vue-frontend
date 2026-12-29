---
source: src/modules/webhooks/store.ts
source_sha256: fc68ad4cf703b40b07c840878ec0831074430d5e6b00138070b29934245fa568
context_sha256: 744c368ebd216a85239e0b361195d6a83c4b7975dbfb46025cb48e4c021e930c
generated_at: 2026-12-29T06:12:34.472013+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/store.ts

## Purpose
Pinia store (`useWebhooksStore`) for webhook subscriptions, their delivery log, and the event catalogue. It wraps two `useStructureCrudApi` instances (subscriptions: full CRUD except create; deliveries: read and replay only) and adds hand-written actions for cases the generic shape doesn't fit. Its main reason for existing is to keep plaintext secrets out of the store's cached state.

## Key elements
- `useWebhooksStore`: the exported store, defined with `defineStore('webhooks', ...)`.
- Subscriptions CRUD instance (`resourceKey: 'webhooks-subscriptions'`, `staleTime: 0`). It exposes:
  - state: the dictionary and list, `selectedSubscriptionId`/`currentSubscription`, filters, and paging/loading state;
  - actions: `fetchAllSubscriptions`, `fetchSubscription`, `watchSubscription`, `watchSubscriptionsSearch`, `updateSubscription`, `deleteSubscription`, and `fetchAnySubscriptions`.
  - Its `list` fetches with the API's maximum page size. Its `search` maps `SubscriptionFilters` (`enabled`, `autoDisabled`, `sort`) to the list API call. Its `remove` treats a 404 as done if the subscription can't be re-read, via `orAlreadyGone` and `readAgain`.
- `createSubscription(data)`: sends the create request through `fetchAny` with no query key. The request carries an `Idempotency-Key` from `useIdempotencyKey`/`sendKeyed`. The secret fields (`secret`, `newSecret`) are stripped before the record is cached with `editRecord`. The full response, secret included, is returned to the caller for the reveal modal.
- `createSecret(id)`: mints a new secret on a subscription's ring. It uses the same scrub-and-cache pattern as `createSubscription`, with `writeSettings()` for the key.
- `readSecret(id, secretId)`: re-reads one living secret. The result goes only to the caller. It uses its own `write`-prefixed key so the busy flag sees it. (Its body is not visible in the part of the file shown here.)
- `removeSecret`, `enableSubscription`, `disableSubscription`: hand-written actions on their own routes. Their answers carry no secret, so they are cached. (The module docblock describes them. Their bodies are not in the part shown.)
- `writingSubscription`: computed, true while any `write`-keyed action is in flight.
- `writeSettings()`: per-viewer `['write', viewerId | 'guest']` key with `forced: true`.
- `readAgain(id)`: reads a subscription past the cache and stores it.
- `SubscriptionFilters` and `DeliveryFilters` (`subscriptionId`, `status`): filter shapes.
- `MAX_PAGE_SIZE`: the API's page-size ceiling, used as the "fetch all" size.
- The docblock also names a deliveries instance (list and replay) and an event catalogue. The imports include `listWebhookDeliveries`, `replayWebhookDelivery` and `listWebhookEvents`.

## Relationships
- `index.ts`: the module entry. It sits next to the store in the module.
- `views/WebhooksList.vue`, `WebhookCreate.vue`, `WebhookEdit.vue`, `WebhookTarget.vue`, `WebhookDeliveries.vue`: the views that consume the store's lists, records, and create/secret/enable/disable/replay actions.
- `tests/store.spec.ts` and the `webhook-*` view specs (create, edit, target-confirm-once, target-rotate): tests of the store and of the views that call it.
- It depends on `@api` (the endpoint functions), `@/infrastructure/session.ts` (viewer id for the write key), `query-client.ts`, `utils/sort.ts`, `utils/already-done.ts`, `utils/errors.ts`, `http/idempotency.ts`, `@guebbit/vue-toolkit`, and `@/i18n`.

## Notes
- Don't use the generic `createOne`/`updateOne` for anything that returns a secret. The generic path caches the raw response in store state, where anything with `getRecord(id)` could read it.
- `queryClient.setQueryDefaults(['webhooks-subscriptions', 'any'], { gcTime: 0 })` makes the query cache drop keyed hand-written answers at once. Otherwise they would stay for about five minutes.
- The scrub-and-cache runs inside the function passed to `fetchAny`, not in a `.then` on its result. This is because `fetchAny` can return `undefined`.
- `staleTime: 0` is deliberate. Deliveries change a subscription's health (failure streak, auto-disable) with no edit, so nothing would mark a cached copy as old.
- `createSubscription` reuses the same idempotency key after a lost answer or `IDEMPOTENCY_IN_FLIGHT`, and mints a fresh key after any answer. A repeated send returns no secret.
- The deliveries dropdown won't show subscriptions beyond `MAX_PAGE_SIZE`, and the code accepts this.
- See `docs/modules/webhooks.md` for more.

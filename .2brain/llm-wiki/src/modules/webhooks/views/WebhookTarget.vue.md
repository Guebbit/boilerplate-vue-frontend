---
source: src/modules/webhooks/views/WebhookTarget.vue
source_sha256: 38492344cb893459dd92d7aecb7a61734e1b24f30f8037b47037fe902456a7d3
context_sha256: 3150d59b23fcbda0ef2a1dbe841f12e33efafefd1277642aedf1d4da8cdf22bb
generated_at: 2026-12-29T06:13:23.130967+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookTarget.vue

## Purpose
Read-only detail page for a single webhook subscription. It loads the record by route `id`, shows its fields and status, and offers the actions the server would accept: enable/disable, secret-ring management (rotate, show, remove) and delete. Each button appears only when the record's own `actions` flag allows it.

## Key elements
- **Named component block** – a plain `<script>` block that sets `name: 'WebhookTargetPage'`. `<script setup>` can't declare a name, and the name is used for devtools and `<KeepAlive>`.
- **`id` prop** – the route subscription id.
- **`subscriptionWatch`** – calls the store's `watchSubscription(() => id, …)` with `staleTime: 0`. Deliveries write the failure streak and the auto-disable, so a kept copy would go stale. `onError` is `useMissingRecord()`, which leaves for the Error page on a 404 or 403.
- **`currentSubscription`** – the watcher's `data`, used instead of the store's selection because a failed read drops the selection.
- **`loadFailed` and `retryLoad`** – `loadFailed` is true when nothing has loaded and there is an error. `retryLoad` calls `refetch()`.
- **`historyTo`** – `useHistoryLink` result, the audit log filtered on this subscription. It is hidden without `read:AuditLog` or on a build with no audit log.
- **Hero and stat computeds**:
  - `heroTitle` falls back from the URL to the id to the page title.
  - `heroDescription` uses `formatText`.
  - `subscriptionStatus` is the localized label from `subscriptionStatusOf`.
  - `eventTypesStat` shows "All" when the event types include `*`, and the count otherwise.
- **`retiresAtBySecret`** – a map from secret id to `retiresAt`, built from `retiringSecrets`. A secret not in the map is the current one.
- **`handleEnable`** – enables the subscription and toasts the result. Failures go to the status error alert.
- **`handleDisable`** – wrapped in `singleFlight`. It asks for confirmation through `useDialogStore().confirm`, then disables and toasts.
- **`handleCreateSecret`** – rotates the secret and stores `newSecret` in `revealedSecret`, which opens `SecretRevealModal`. If the call fails, it reports the error and then re-reads the ring with `refetch()`. It tracks that re-read in `rereadingSecrets`, because a secret may have been made without being seen.
- **`handleRemoveSecret`** – wrapped in `singleFlight`. It asks for confirmation with `color: 'error'`, then calls `removeSecret`.
- **`handleShowSecret`** – wrapped in `singleFlight`. It calls `readSecret` and holds the result in `shownSecret`. `readingSecretId` marks the pressed button as busy without disabling it, so the browser doesn't take focus away. A result or error that arrives after the page was left is dropped, using `pageGone()` from `usePageGone`.
- **`useBlockingError` instances** – separate message/report/clear sets for status, create-secret, remove-secret, show-secret and delete. Each failure appears in the alert for its own control.
- **Delete handler** – a delete handler follows these in the file. Its start is visible: it deletes after an explicit confirmation and then returns to the list. The rest isn't shown here.
- **Layout components** – `ItemDetailLayout`, `ItemDetailHero`, `CardDetail`, `RecordAsideCard`, `CardMaterialStat`, `ItemDetailField`, `InlineErrorAlert`, `SubscriptionStatusChip` and `SecretRevealModal`. Icons come from `lucide-vue-next`.

## Relationships
- **`../store.ts`** – `useWebhooksStore` supplies `watchSubscription`, `createSecret`, `readSecret`, `removeSecret`, `deleteSubscription`, `enableSubscription` and `disableSubscription`. `writingSubscription` is read through `storeToRefs`. Secrets are never kept in the store's cache.
- **`../domain/subscription-status.ts`** – `subscriptionStatusOf` maps the record to the status key used for the localized label.
- **`../domain/event-options.ts`** – `shownEventTypes` is imported here. Its use is not visible in the part of the file shown.
- **`../components/SubscriptionStatusChip.vue`** – imported to show the subscription's status.
- **`src/infrastructure/utils/logger.ts`** – a graph neighbor. No use of it is visible in the part of the file shown.
- **Tests** in `../tests/` cover this page's behaviors: `webhook-target-confirm-once.spec.ts`, `webhook-target-events.spec.ts`, `webhook-target-history.spec.ts`, `webhook-target-rotate.spec.ts` and `webhook-target-show-secret.spec.ts`.
- **Shared infrastructure** – the page also uses `singleFlight`, `useBlockingError`, `usePageGone`, `useMissingRecord`, `useHistoryLink`, `useDialogStore` and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- Outcomes are reported in two ways. Enable, disable and remove toast on success. Failures block in place through the per-control `useBlockingError` alerts, not toasts. Create-secret and show-secret have no success toast: the first opens the reveal modal and the second opens the secret window.
- The new secret and the re-read secret live only in local refs (`revealedSecret`, `shownSecret`). They are never given to the store.
- `handleDisable`, `handleRemoveSecret` and `handleShowSecret` use `singleFlight`, which guards against repeated presses. `handleEnable` and `handleCreateSecret` are not wrapped.
- After a failed rotation, `refetch()` is used instead of re-selecting a record. This stops a late failure from swapping the record on screen.

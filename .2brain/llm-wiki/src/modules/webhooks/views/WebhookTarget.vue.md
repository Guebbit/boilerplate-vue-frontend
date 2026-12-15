---
source: src/modules/webhooks/views/WebhookTarget.vue
source_sha256: ac120fd1adc85765f7458602c6d8fb94c791b4109f98fb14cf4c00c7df3ae045
context_sha256: 93f40b27dd11db283c0a5d8be60590c7893ea701253fb4f5fc59ebbfe929f847
generated_at: 2026-12-14T11:25:49.310349+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookTarget.vue

## Purpose
Read-only detail page for a single webhook subscription. It loads the record by route `id`, shows its fields, status and stats, and offers the actions the server would accept: enable/disable, rotate secret, remove secret, and delete. Each button shows only when the record's own `actions` flag allows it.

## Key elements
- **Named script block**: `export default { name: 'WebhookTargetPage' }` gives the SFC a stable name for devtools and `<KeepAlive>`. `<script setup>` can't declare one.
- **`id` prop**: the optional route subscription id.
- **`watchSubscription(() => id, { staleTime: 0, onError: useMissingRecord() })`**: selects and loads the record whenever `id` changes. A 404 or 403 sends the user to the Error page. `staleTime: 0` is used because deliveries write the failure streak and the auto-disable, so a cached copy goes stale.
- **`currentSubscription` / `writingSubscription`**: store refs, taken through `storeToRefs`.
- **`historyTo`** (`useHistoryLink`): link to the audit log filtered on this subscription. It is hidden without `read:AuditLog` or on a build with no audit log.
- **Computed display values**:
  - `heroTitle` falls back from the URL to the route id to the generic page title.
  - `heroDescription` shows the description via `formatText`.
  - `subscriptionStatus` is the localized label for `subscriptionStatusOf(...)`.
  - `retiresAtBySecret` is a map from secret id to `retiresAt`. A secret missing from it is the current one.
  - `asideFields` holds the created-at and updated-at rows for the aside card.
- **`revealedSecret`**: holds the newly minted secret only until the `SecretRevealModal` is dismissed. The store cache never sees it.
- **Handlers**:
  - `handleEnable` enables the subscription and shows a toast.
  - `handleDisable` confirms through the dialog store, then disables. It is wrapped in `singleFlight`.
  - `handleCreateSecret` calls `createSecret` and opens the reveal modal with `newSecret`.
  - `handleRemoveSecret(secretId)` confirms with an error color, then removes the secret. It is wrapped in `singleFlight`.
  - `handleDelete` confirms, deletes, toasts, and pushes to the `WebhooksList` route. It is wrapped in `singleFlight`.
- **Blocking errors**: four separate `useBlockingError()` instances cover status, create-secret, remove-secret and delete. Each failure shows in place, near its control, instead of as a toast.
- **Template**: it composes `ItemDetailLayout`, `ItemDetailHero`, `CardMaterialStat` (status, consecutive failures, event-type count), `CardDetail` with `ItemDetailField` rows, `SecretRevealModal` and `InlineErrorAlert`. Only the start of the template (the reveal modal, hero, stats and the opening of the details card) is covered here.

## Relationships
- `src/modules/webhooks/store.ts` (`useWebhooksStore`): supplies `watchSubscription`, `createSecret`, `removeSecret`, `deleteSubscription`, `enableSubscription` and `disableSubscription`. It also supplies the `currentSubscription` and `writingSubscription` state.
- `src/modules/webhooks/domain/subscription-status.ts`: `subscriptionStatusOf` maps a subscription to the status key used for the `webhook-status.*` translations.
- `src/modules/webhooks/components/SubscriptionStatusChip.vue`: imported for showing the status.
- `src/infrastructure/utils/logger.ts`: a graph neighbor, but the visible part of the file doesn't use it.
- `src/modules/webhooks/tests/webhook-target-confirm-once.spec.ts` and `src/modules/webhooks/tests/webhook-target-history.spec.ts`: tests for this page. By their names, they cover the once-only confirmation (consistent with `singleFlight`) and the History link.
- Shared helpers: `useMissingRecord`, `singleFlight`, `useBlockingError`, `useHistoryLink`, `useDialogStore` and the formatters. The shared UI components are listed under Key elements.

## Notes
- The secret shown after rotation lives only in this component's `revealedSecret` ref. It is cleared on the modal's `done` event.
- `singleFlight` guards the confirm-then-act handlers (disable, remove secret, delete). `handleEnable` and `handleCreateSecret` are not wrapped.
- All handlers return early when `id` is missing.
- Delete and secret removal use `color: 'error'` in their confirm dialogs. Disable uses the default color.

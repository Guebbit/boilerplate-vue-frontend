---
source: src/modules/webhooks/views/WebhookCreate.vue
source_sha256: c61e730297a392fb750f39e3495f2bdca211323c009299cdfd3082f4ed95c224
context_sha256: e58374d5ddbef32237da6ff34a041092011bfc24334470d41aa40aa96d1d0293
generated_at: 2026-12-14T11:24:50.425779+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookCreate.vue

## Purpose
Page for creating a webhook subscription. It renders a form (URL, description, event types), validates and submits it, then shows the one-time signing secret in a reveal modal. Only after the visitor dismisses the modal does it navigate to the new subscription's detail page.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'WebhookCreatePage'`, because `<script setup>` can't declare a component name.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): supplies `form`, `formErrors`, `showFormErrors`, `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`. It validates against `webhookCreateSchema`.
  - It revalidates when `locale` changes.
  - It resolves the form element lazily from the `FormCard` ref (`card.value?.formElement`).
  - Invalid input shows a `generic.fix-errors` toast.
- **`submitForm`**: clears the blocking error, then runs `handleSubmit`.
  - It builds the body with `toRequestBody('CreateWebhookSubscriptionBody', …)` and calls `createSubscription`.
  - If the result has a `secret`, it stores `createdSubscriptionId` and `revealedSecret`.
  - On failure, `applyServerErrors` maps server errors onto fields. Any error it can't map goes to `reportSubmitError`.
- **`handleSecretDone`**: runs when the modal emits `done`. It calls `markSaved()`, shows a success toast, clears `revealedSecret`, and pushes the `WebhookTarget` route with the new `id` via `routerLinkI18n`.
- **`revealedSecret` / `createdSubscriptionId`**: local refs. The modal is driven by `revealedSecret`.
- **`useBlockingError`**: provides `submitError`, shown in place by `InlineErrorAlert` (`data-test="webhook-create-error"`).
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before navigating away from an unsaved form.
- **Event catalogue**: `fetchEventCatalog()` is called on mount. `eventCatalog` and `loadingEventCatalog` come from `storeToRefs`. They feed a multiple, chips `v-select` that uses `eventOptionProps` for item props.
- **Template**: `SecretRevealModal`, plus a `FormCard` containing two `v-text-field`s (`webhook-url`, `webhook-description`) and the `v-select` (`webhook-event-types`). Field errors show only when `showErrors` is true, through `fieldErrorProps`.

## Relationships
- `src/modules/webhooks/store.ts`: uses `useWebhooksStore` for `createSubscription`, `fetchEventCatalog`, `eventCatalog` and `loadingEventCatalog`. The component comments say the store never caches the secret.
- `src/modules/webhooks/schemas.ts`: provides `webhookCreateSchema`, used for form validation.
- `src/modules/webhooks/domain/event-options.ts`: provides `eventOptionProps`, used to render the event-type select items.
- `src/modules/webhooks/tests/webhook-create-view.spec.ts`: the spec for this view.
- `src/infrastructure/utils/logger.ts` and `src/modules/account/views/TwoFactorChallenge.vue` are graph neighbors, but this file shows no direct use of either.

## Notes
- The secret exists only in this component's local state. Navigation is deliberately delayed until the modal is dismissed, so the visitor can't leave without seeing it.
- If `createSubscription` returns no `secret`, nothing happens: no modal, no navigation and no toast.
- `markSaved()` is called in `handleSecretDone`, not at submit time. The form therefore still counts as dirty while the modal is open.
- The `router.push` is fire-and-forget (`void`). A failed navigation is reported through `router.onError`, not as an error toast.
- API failures that can't be mapped to a field block the form in place. They don't go through the toast queue.

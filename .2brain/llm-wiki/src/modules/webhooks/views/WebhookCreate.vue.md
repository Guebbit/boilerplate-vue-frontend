---
source: src/modules/webhooks/views/WebhookCreate.vue
source_sha256: c6af02db798e969d8c3af5eed577a5f685ae9b16da9396c30d83799975ed9282
context_sha256: e58374d5ddbef32237da6ff34a041092011bfc24334470d41aa40aa96d1d0293
generated_at: 2026-12-29T06:12:45.210240+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookCreate.vue

## Purpose
The page for creating a webhook subscription. It renders a form (URL, description, event types) and submits it through the webhooks store. On success it shows the newly minted signing secret once in a reveal modal, then sends the visitor to the new subscription's detail page.

## Key elements
- **Named script block**: exports `name: 'WebhookCreatePage'` so the SFC has a stable name for devtools and `<KeepAlive>`. `<script setup>` can't declare one.
- **`useStructureFormValidation`**: provides `form`, `formErrors`, `isDirty`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It validates against `webhookCreateSchema`.
  - It revalidates when the locale changes.
  - It reads the `<form>` element from the `FormCard` ref.
  - On invalid input it toasts `generic.fix-errors`.
- **`options` / `eventTitle` / `pickEventTypes`**:
  - `options` builds the select items from the store's `eventCatalog` via `eventOptions`.
  - `eventTitle` shows `*` as the localized "All events" label.
  - `pickEventTypes` passes each pick through `nextEventChoice` before it is written to `form.eventTypes`.
- **`submitForm`**:
  - It clears any previous submit error.
  - It builds the request body with `toRequestBody('CreateWebhookSubscriptionBody', …)`.
  - It calls `createSubscription`.
  - It then branches on the result:
    - **Secret returned and page still mounted:** it stores `createdSubscriptionId` and `revealedSecret`, which opens the modal.
    - **No secret:** it toasts a "secret not shown" notice and opens the subscription.
    - **Page already gone:** it calls `warnSubmit` with the notice and doesn't navigate.
  - Server errors go to `applyServerErrors`. Errors that can't be mapped to a field go to `reportSubmitError`.
- **`handleSecretDone`**: runs when the modal is dismissed. It toasts success, clears the secret and opens the subscription.
- **`openSubscription`**: calls `markSaved()` so the leave guard stays quiet. It then pushes the `WebhookTarget` route with the id, fire-and-forget.
- **Template**: `SecretRevealModal` plus a `FormCard` containing a URL `v-text-field`, a description `v-text-field`, a multi-select `v-select` with chips, and an `InlineErrorAlert` for blocking submit errors.

## Relationships
- **`../store` (`useWebhooksStore`)**: supplies `createSubscription`, `fetchEventCatalog` (called on mount), and the reactive `eventCatalog` and `loadingEventCatalog`. The secret is deliberately not cached in the store.
- **`../domain/event-options.ts`**: supplies `eventOptions`, `eventOptionProps`, `nextEventChoice` and the `EventOption` type for the event-types field.
- **`../schemas.ts`**: supplies `webhookCreateSchema`, used for form validation.
- **`@/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but nothing in this file's content imports or uses it.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: listed as a graph neighbor, but nothing in this file's content references it.
- **`../tests/webhook-create-view.spec.ts`**: the spec for this view.
- **Shared pieces**:
  - `FormCard`, `SecretRevealModal` and `InlineErrorAlert` for the UI.
  - `useLeaveGuard` with `useSessionStore` for unsaved-form warnings.
  - `useBlockingError` and `usePageGone` for error state and page-left detection.
  - `fieldErrorProps` for field error binding.
  - `routerLinkI18n` for navigation.
  - `@guebbit/vue-toolkit` for notifications and form validation.

## Notes
- The secret exists only in the component's local `revealedSecret` ref. It is cleared on `Done`.
- If the page was left while the create was in flight (`usePageGone`), no modal or navigation happens. The notice is shown through `warnSubmit` instead.
- The form is dirty-tracked with a leave guard, and `markSaved()` is called before navigating so a successful create doesn't prompt.
- The description is omitted when empty, because the create schema isn't nullable.
- The `v-select` chip slot overrides chip classes so the long "All events" label can wrap on narrow screens.

---
source: src/modules/webhooks/views/WebhookEdit.vue
source_sha256: 37930149b68001cae71dabdd06e6345b3a32266761832e42bb4d2e9ed44c290a
context_sha256: febdc802559837c0a97766685baa0c46b67647a4e865828207e552b97108d1ed
generated_at: 2026-12-14T11:25:29.555971+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookEdit.vue

## Purpose
Edit page for a webhook subscription. It loads the record by route `id` and shows a form for `url`, `description` and `eventTypes`. Secret-ring actions and the on/off switch are deliberately left to the detail page. Only plain field editing happens here.

## Key elements
- **Named component block**: a plain `<script>` block that sets `name: 'WebhookEditPage'`. `<script setup>` can't declare a name itself.
- **`id` prop**: the optional route param identifying the subscription.
- **Store wiring**: takes `watchSubscription`, `updateSubscription`, `fetchEventCatalog` and `fetchSubscription` from `useWebhooksStore()`. It reads `currentSubscription`, `eventCatalog`, `loadingEventCatalog` and `loadingSubscriptions` through `storeToRefs`.
- **`onMounted`**: fetches the event catalogue for the multiselect.
- **`streamLocked`**: computed from `isStreamLocked(currentSubscription.eventTypes, eventCatalog)`. When true, the URL and event-types fields are disabled and a hint is shown. A description-only save still works.
- **Form**: `useStructureFormValidation<WebhookEditForm>` with `webhookEditSchema`. It revalidates when the locale changes, and `onInvalid` toasts `generic.fix-errors`.
- **`activateAutoHydrate`**: fills the form from `currentSubscription`, wrapped in `holdWhileSubmitting` so hydration pauses during a save.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before a dirty form is lost. `markSaved` is called after a successful save.
- **`useBlockingError`**: holds the form-level error (`formError`, `reportFormError`, `warnFormError`, `clearFormError`).
- **`useStaleRecord`**: handles a 412 on save. `isStale` and `reloadLatest` re-fetch the subscription with `{ forced: true }`, which re-hydrates the form and refreshes the ETag.
- **`submitForm`**:
  1. Clears the form error.
  2. Runs `handleSubmit`. A missing `id` is a no-op.
  3. Builds the body with `toRequestBody('UpdateWebhookSubscriptionBody', …)`.
  4. Calls `updateSubscription(id, body)`, then `markSaved()` and a success toast.
  5. On error, tries `handleStaleSave` first, then `applyServerErrors` with `onUnmapped` reporting to the form error.
- **`watchSubscription(() => id, { onError: useMissingRecord() })`**: selects and loads the record when the id changes. A missing or forbidden record leaves for the Error page.
- **`heroTitle` / `heroDescription`**: the title is the URL, falling back to the route id and then the page title. The description is formatted with `formatText`.
- **`asideFields`**: the aside summary rows (id, created, updated), each with an icon and formatted with `formatDateTime`.
- **Template**: `ItemDetailLayout` with `ItemDetailHero` and a `CardDetail` form.
  - The form sits in a `<fieldset>` disabled while `loadingSubscriptions`.
  - Fields are `v-text-field` (url, description) and a multiple, chips `v-select` for `eventTypes`.
  - The submit button is disabled while `isSubmitting` or `loadingSubscriptions`. A reset button calls `resetForm`.
  - An `InlineErrorAlert` uses the `warning` type when stale, otherwise `error`.
  - A "reload latest" button shows only when stale.
  - Fields carry `data-test` attributes.

## Relationships
- **`src/modules/webhooks/store.ts`**: provides all subscription state and actions. This page owns no fetching logic beyond calling them.
- **`src/modules/webhooks/schemas.ts`**: supplies `webhookEditSchema` for validation.
- **`src/modules/webhooks/domain/event-options.ts`**: supplies `eventOptionProps` (per-item props for the select) and `isStreamLocked`.
- **`src/modules/webhooks/tests/webhook-edit-view.spec.ts`**: the view's test file.
- **`src/infrastructure/utils/logger.ts`**: a graph neighbor, but the visible part of this file doesn't use it.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: a graph neighbor, but the visible part of this file has no interaction with it.
- Shared infrastructure it uses:
  - `useSessionStore`
  - `useLeaveGuard`
  - `holdWhileSubmitting`
  - `useMissingRecord`
  - `useBlockingError`
  - `useStaleRecord`
  - `toRequestBody`
  - the formatters
  - `@guebbit/vue-toolkit` (notifications and form validation)
  - the shared UI organisms and molecules

## Notes
- The 412 (stale) handling relies on the ETag refresh done by the forced re-fetch.
- `toRequestBody` converts a cleared description (`''` from Vuetify) to `null`. A raw empty string would be a 422.
- The aside labels reuse `webhook-target-page.*` i18n keys.
- The aside fields are computed, but the visible template doesn't show where they are rendered. `RecordAsideCard` is imported.

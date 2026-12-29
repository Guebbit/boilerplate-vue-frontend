---
source: src/modules/webhooks/views/WebhookEdit.vue
source_sha256: 3b4163e7bb6a7a2acbb6fa4384cdd8de4aaba9b6e598adcbac04794a899f04ed
context_sha256: 2784384e350b4bad5c290f61d2ba2f01ac41411dfb259b0d50e4683c441ec024
generated_at: 2026-12-29T06:13:09.255328+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/webhooks/views/WebhookEdit.vue

## Purpose
Edit page for a webhook subscription. It loads the record by route `id` and shows a form for `url`, `description` and `eventTypes`. Secret-ring actions and the on/off switch are deliberately left to the detail page. The page renders inside `ItemDetailLayout` with a hero and an aside summary card.

## Key elements
- **Component name block**: a plain `<script>` block sets `name: 'WebhookEditPage'`, because `<script setup>` can't declare a name.
- **`id` prop**: the optional route param identifying the subscription.
- **`subscriptionWatch` / `currentSubscription`**: from `watchSubscription(() => id, { onError: useMissingRecord() })`. The page reloads when the id changes. A missing or forbidden record leaves for the Error page. It uses the record taken by id, not the store's selection, because a failed read drops that selection.
- **`loadFailed` / `retryLoad`**: `loadFailed` is true only if the record never loaded and there is an error. `retryLoad` calls `refetch()`, and the layout's `@retry` is wired to it.
- **`fetchEventCatalog`**: called on mount to fill the events multiselect.
- **`streamLocked`**: computed with `isStreamLocked`. It is true when the stored filter names an event the caller can't read. In that case the server refuses url and events changes, so those fields lock. A description-only save still works.
- **`formState`**: built with `useStructureFormValidation` and `webhookEditSchema`. It revalidates on locale change and toasts `generic.fix-errors` when invalid.
- **`options`, `eventTitle`, `pickEventTypes`**: `options` comes from `eventOptions(eventCatalog)`, with "All events" first. `eventTitle` shows `*` as the "All events" label. `pickEventTypes` applies `nextEventChoice` to `form.eventTypes`.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before leaving a dirty form. The session check tells a forced sign-out from a choice to leave.
- **`shownSubscription`**: the record with `eventTypes` passed through `shownEventTypes`. It fills the form and is the baseline a save is diffed against, so a stored `*` beside names isn't sent back as a change.
- **`holdWhileSubmitting`**: fills the form from the record, and refills it when the record changes, but never over unsaved edits. It returns `conflict`, `saved` and `refused`. Its callback for a save thought lost but actually taken clears the stale and form errors and shows the success toast.
- **`heroTitle` / `heroDescription`**: the title is the URL, else the route id, else the page title. The description goes through `formatText`.
- **`useBlockingError`**: gives `formError`, `reportFormError`, `warnFormError` and `clearFormError`. It blocks this form in place after a failed save.
- **`usePageGone`**: detects that the page was left while a save was in flight.
- **`useStaleRecord`**: handles a 412 on save, or a re-read that moves a field under unsaved edits. `reloadLatest` refetches the record and resets the form if the read succeeded. The refetch also refreshes the `ETag` sent on the next save.
- **`submitForm`**:
  - It does nothing if the form is in conflict. Otherwise it clears the form error and stale state.
  - It runs `handleSubmit`, which returns early without a route `id`.
  - `toRequestBody('UpdateWebhookSubscriptionBody', …, shownSubscription)` turns an empty description into `null`.
  - It then calls `updateSubscription(id, body)`, then `saved(...)` and a success toast.
  - On error it calls `refused()` if the server answered with anything other than 412, 502 or 504. If the page is gone it reports the error. Otherwise it tries `handleStaleSave`, then `applyServerErrors` with unmapped errors reported as the form error.
- **`asideFields`**: `DetailFieldRow[]` for the aside card, with the id, created-at and updated-at rows. They use `Hash`, `Calendar` and `Clock` icons and `formatDateTime`.

## Relationships
- **`../store.ts`** (`useWebhooksStore`): supplies `watchSubscription`, `updateSubscription`, `fetchEventCatalog`, `eventCatalog`, `loadingEventCatalog` and `loadingSubscriptions`. The form fieldset is disabled while `loadingSubscriptions` is true.
- **`../schemas.ts`**: `webhookEditSchema` validates the form.
- **`../domain/event-options.ts`**: provides `eventOptions`, `eventOptionProps`, `isStreamLocked`, `nextEventChoice`, `shownEventTypes` and the `EventOption` type for the events field.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but the visible part of the file doesn't use it.
- **`tests/webhook-edit-view.spec.ts`**: the spec for this view.
- **`AccountExportDownload.vue` and `TwoFactorChallenge.vue`** (account views): they appear as graph neighbors, but the visible part of this file has no direct interaction with them.

## Notes
- `loadingEventCatalog`, `eventOptionProps`, `fieldErrorProps`, `routerLinkI18n`, `reloadLatest`, `isStale`, `formErrors`, `showFormErrors`, `isSubmitting`, `formError` and `streamLocked` are set up in the script. They are presumably consumed by the template.
- A save the server answered (other than 412, 502 or 504) is treated as refused. A 412, 502 or 504 is treated as possibly applied or stale.

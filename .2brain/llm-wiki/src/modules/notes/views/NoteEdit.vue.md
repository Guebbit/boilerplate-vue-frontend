---
source: src/modules/notes/views/NoteEdit.vue
source_sha256: 89fae4bf17864593e249b888aa966174a878bcd96e0be742b5231ade51da95c8
context_sha256: d5d6c0365b27386aca76c96163b794134166404f584401cf77dbb2c42ef7f84c
generated_at: 2026-12-14T10:57:40.749529+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteEdit.vue

## Purpose
Edit screen for a single note, routed by `id`. It hydrates the form from the cached/store record, saves only the changed fields (title, body) plus an optional cover image, and handles the record changing underneath the user (HTTP 412, with a "reload latest" option). The note's status is not a form field. It is changed through server-listed transitions rendered by `NoteStatusActions`.

## Key elements
- **Named component block**: a plain `<script>` exporting `name: 'NoteEditPage'`, alongside `<script setup>`, for devtools and `<KeepAlive>`.
- **`id` prop**: optional route note id.
- **`useStructureFormValidation<NoteEditForm>`**: supplies `form` (`title`, `body`, `imageUpload`), `formErrors`, `showFormErrors`, `isDirty`, `isSubmitting`, `resetForm`, `handleSubmit`, `activateAutoHydrate` and `applyServerErrors`. It validates with `noteFormSchema`, revalidates when the locale changes, and shows a `generic.fix-errors` toast on invalid input.
- **`activateAutoHydrate(holdWhileSubmitting(...))`**: fills the form from `currentNote` (title, body). It re-hydrates when the record changes, but holds off while a submit is in flight.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before leaving a dirty form. `markSaved()` lifts the warning after a save. The `session.isAuth` check lets the guard distinguish a forced sign-out from a user's choice.
- **`submitForm`**:
  1. Clears the form error.
  2. Runs `handleSubmit`.
  3. Builds a diff with `toRequestBody('UpdateNoteByIdBody', ...)` against `currentNote`.
  4. Calls `updateNote(id, changes)`.
  5. If a file was picked, uploads it via `setCover` wrapped in `trackUpload`.
  6. Clears `imageUpload`, calls `markSaved()` and shows a success toast.
  
  On failure it first tries `handleStaleSave`. Otherwise it calls `applyServerErrors`, and any unmapped error goes to `reportFormError`.
- **`useStaleRecord`**: provides `isStale`, `handle` and `reloadLatest`. Reloading calls `fetchNote(id, { forced: true })`, which bypasses the cache.
- **`useBlockingError`**: provides the form-level `formError` message with its `report`, `warn` and `clear` functions.
- **`useNoteTransition(() => id)`**: provides `changeStatus`, `busy` and `error` (as `statusError`). `provideNote({ note, changeStatus, busy })` shares them with descendants.
- **`mayEdit`**: `currentNote.actions.update !== false`. It is true while loading. When false, an info alert (`data-test="note-read-only"`) is shown and the fieldset is disabled.
- **`watchNote(() => id, { onError: onMissingRecord })`**: selects and hydrates the note when the route id changes. `useMissingRecord` handles a 404 or 403 by sending the user to the Error page.
- **`asideFields`**: created-at and updated-at rows (formatted with `formatDateTime`) for the aside summary card.
- **Template**: `ItemDetailLayout` with an `ItemDetailHero` (title from `heroTitle`) and a `CardDetail`. The card holds the `<form>` with `v-text-field` for title, `v-textarea` for body, `FormImageUpload` for the cover, and submit and reset buttons. The fieldset is disabled while `loading` or when `!mayEdit`. An `InlineErrorAlert` shows `formError` as a warning when stale and as an error otherwise. The prompt cuts off after this point, so the rest of the template is not documented here.

## Relationships
- `src/modules/notes/store.ts` (`useNoteStore`): the source of `currentNote` and `loading`, and of the actions `watchNote`, `updateNote`, `setCover` and `fetchNote`.
- `src/modules/notes/schemas.ts`: `noteFormSchema` validates the form.
- `src/modules/notes/provided.ts`: `provideNote` exposes the note, `changeStatus` and `busy` to child components.
- `src/modules/notes/components/NoteStatusActions.vue`: imported here. The status-transition UI that consumes the provided note.
- `src/modules/notes/composables/use-note-transition.ts`: supplies `changeStatus`, `busy` and `error`. Its doc comment says it is the same composable the detail screen uses.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor, but no use of it is visible in the shown portion of the file.
- `src/modules/account/views/TwoFactorChallenge.vue`: listed as a graph neighbor, but no interaction is visible in the shown portion.
- `src/modules/notes/tests/note-edit-view.spec.ts`: the view's test suite.
- Shared infrastructure and UI pieces from `@/infrastructure/*` and `@/ui/*` (session store, leave guard, stale-record, blocking-error and missing-record helpers, layout organisms), plus `useNotificationsStore` and `useStructureFormValidation` from `@guebbit/vue-toolkit`.

## Notes
- The `<script setup>` module comment references `docs/understand/request-flow-strategies.md#conditional-writes` for the 412 flow.
- The route's coarse `meta.can` admits the user, but the row's `actions.update` has the final say.
- Only changed fields are sent, because `toRequestBody` diffs against the loaded record.
- The cover upload is a separate request after the JSON PATCH. The picked file is cleared afterwards so the next save does not re-upload it.
- `id` is destructured from `defineProps`, and the code reads it reactively, for example in `() => id`.

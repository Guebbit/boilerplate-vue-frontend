---
source: src/modules/notes/views/NoteEdit.vue
source_sha256: 89fae4bf17864593e249b888aa966174a878bcd96e0be742b5231ade51da95c8
context_sha256: 209d8fdfe4669013c19473a1e742a88fc48c308671db8b4ce4d417b474ee547d
generated_at: 2026-12-14T08:25:40.840008+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteEdit.vue

## Purpose
Edit screen for a single note, routed by `id`. It hydrates the form from the store's current note, sends only the changed fields, and handles the record changing under it (HTTP 412 with a "reload latest" option). The editable fields are title, body and a cover image. Status is not a form field: it is changed through server-provided transitions. The form is read-only when the row's `actions.update` is false.

## Key elements
- **Named script block**: exports `name: 'NoteEditPage'`, since `<script setup>` cannot set a component name.
- **`id` prop**: optional route note id.
- **Store wiring**: `useNoteStore()` supplies `watchNote`, `updateNote`, `setCover` and `fetchNote`. `currentNote` and `loading` come via `storeToRefs`.
- **`useStructureFormValidation<NoteEditForm>`**: from `@guebbit/vue-toolkit`. It uses `noteFormSchema` and provides `form`, `formErrors`, `showFormErrors`, `isDirty`, `isSubmitting`, `resetForm`, `handleSubmit`, `activateAutoHydrate` and `applyServerErrors`. Invalid input triggers a `generic.fix-errors` toast, and validation re-runs when the locale changes.
- **`activateAutoHydrate(holdWhileSubmitting(...))`**: fills `title` and `body` from `currentNote`. Hydration is held while a submit is in progress.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before navigating away from unsaved changes. `markSaved` lifts it after a save.
- **`useBlockingError`**: `formError`, `reportFormError`, `warnFormError` and `clearFormError` block the form in place.
- **`useStaleRecord`**: provides `isStale`, `handleStaleSave` and `reloadLatest`. `reloadLatest` calls `fetchNote(id, { forced: true })`, which refreshes the record and the `ETag` used by the next save.
- **`useNoteTransition(() => id)`**: returns `changeStatus`, `busy` and `error`.
- **`provideNote({ note, changeStatus, busy })`**: exposes the note and status actions to descendants such as `NoteStatusActions`.
- **`mayEdit`**: computed as `currentNote.actions.update !== false`, so it is true while the record loads.
- **`submitForm`**: clears the form error, then runs `handleSubmit`. It builds a diff with `toRequestBody('UpdateNoteByIdBody', { title, body }, currentNote)` and calls `updateNote`. If an image was picked it then calls `setCover` through `trackUpload`. On success it clears `imageUpload`, calls `markSaved()` and shows a `note-edit-page.success-update` toast. Errors go to `handleStaleSave` first, then to `applyServerErrors`, with unmapped errors passed to `reportFormError`.
- **`useMissingRecord()` and `watchNote(() => id, { onError })`**: select and hydrate the note when the id changes. A 404 or 403 sends the visitor to the Error page.
- **`asideFields`**: created and updated timestamps, formatted with `formatDateTime`, for the aside card.
- **Template**: `ItemDetailLayout` with an `ItemDetailHero` (`heroTitle`) and a `CardDetail` form. The form has a read-only info alert, a fieldset disabled when `loading || !mayEdit`, title and body fields with error props, `FormImageUpload` with upload progress, submit and reset buttons, and an `InlineErrorAlert` that shows a warning when stale and an error otherwise. Test hooks use `data-test` attributes.

## Relationships
- **`src/modules/notes/store.ts` (`useNoteStore`)**: source of `currentNote`, `loading` and the fetch/update/cover/watch actions.
- **`src/modules/notes/schemas.ts`**: `noteFormSchema` validates the form.
- **`src/modules/notes/composables/use-note-transition.ts`**: supplies the status-change logic shared with the detail screen.
- **`src/modules/notes/provided.ts`**: `provideNote` shares the note and status actions with child components.
- **`src/modules/notes/components/NoteStatusActions.vue`**: imported by this file. It renders the server-listed status moves using the provided note context.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but no use of it appears in the visible part of the file.
- **`src/modules/notes/tests/note-edit-view.spec.ts`**: the spec for this view.

## Notes
- The page leans on shared helpers for stale-record handling, blocking errors, missing records, leave guarding and upload progress, so most behavior lives outside this file.
- Only fields changed relative to the loaded record are sent, because `toRequestBody` diffs against `currentNote`.
- The cover upload is a separate request that runs after the PATCH. The picked file is cleared on success so the next save does not re-upload it.
- Read-only status comes from the row's `actions.update`. The route's `meta.can` is only a coarse gate.

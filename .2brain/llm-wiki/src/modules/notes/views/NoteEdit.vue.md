---
source: src/modules/notes/views/NoteEdit.vue
source_sha256: 61e53fce284bd9e8406dafdf244fc22dbda87bb5eddf1a49f6a2b0b1924115e8
context_sha256: 02148f83c6af164b53253a8ab574dc58e5ced0d3b80c5b7428417a07adf855e5
generated_at: 2026-12-29T06:06:21.423430+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteEdit.vue

## Purpose
Edit screen for a single note, routed by `id`. It shows the cached record immediately and re-reads it on open (`staleTime: 0`). It sends only the changed fields. When the record changed on the server (412), it says so and offers "reload latest". The form covers title, body and a cover image. Status is not a form field: it changes through the server-listed transitions, and Publish saves unsaved text first. The form is read-only when the row's `actions.update` is false.

## Key elements
- **Named component block**: a separate `<script>` sets `name: 'NoteEditPage'` for devtools and `<KeepAlive>`.
- **`id` prop**: the route note id.
- **`watchNote(() => id, …)`** (from `useNoteStore`): provides `currentNote` and `loadError`. Errors go to `useMissingRecord()`, so a 404 or 403 shows the Error page.
- **`formState`** (`useStructureFormValidation` with `noteFormSchema`): `form`, `isDirty`, `handleSubmit`, `applyServerErrors` and related helpers. It revalidates on locale change and toasts `generic.fix-errors` when invalid.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before unsaved edits are lost. The session check tells a forced sign-out from a user's choice.
- **`holdWhileSubmitting`**: fills the form from the record without overwriting unsaved words. It returns `conflict`, `saved` and `refused`. Its landing callback clears the stale and form errors, then shows a success toast. If the last save was the first half of "Save and publish", it shows a warning instead.
- **`useStaleRecord`**: gives `isStale`, `handleStaleSave`, `reloadLatest` and `clearStale`. Reload latest does a forced `fetchNote` and then `resetForm`.
- **`useBlockingError`**: the form's own `formError`, with `reportFormError`, `warnFormError` and `clearFormError`.
- **`mayEdit`**: true unless `currentNote.actions.update === false`.
- **`submitForm(thenPublish)`**: does nothing and returns `false` if the form is in conflict. Otherwise it validates, builds a diff with `toRequestBody('UpdateNoteByIdBody', …)` and calls `updateNote`. If a cover file was picked, it then calls `setCover` through `trackUpload`. It clears `imageUpload` on success and returns whether the save worked.
- **`saveAndPublish`**: a `singleFlight` that saves with `submitForm(true)`, then calls `changeStatus('publish', …)` only if the save succeeded. It toggles `publishing`.
- **`useNoteTransition(() => id)`**: provides `changeStatus`, `busy` and `statusError`.
- **`provideNote({...})`**: exposes `note`, `busy`, `unsaved`, `locked` (the conflict state) and a `changeStatus` that routes a dirty publish through `saveAndPublish`.
- **`loadFailed` / `retryLoad`**: `loadFailed` is true only if the note never loaded and there is an error. `retryLoad` does a forced `fetchNote` and swallows errors, because the watcher already reports them.
- **`heroTitle`, `asideFields`**: the hero heading, and the created/updated timestamps for the aside card (formatted with `formatDateTime`).
- **Template**: wrapped in `ItemDetailLayout` with `ItemDetailHero`. The rest of the template is outside the visible content.

## Relationships
- **`../store` (`useNoteStore`)**: supplies `watchNote`, `updateNote`, `setCover`, `fetchNote` and the `loading` ref.
- **`../schemas.ts`**: `noteFormSchema` validates the form.
- **`../provided.ts`**: `provideNote` shares note state with descendants.
- **`../components/NoteStatusActions.vue`**: imported by this view, presumably as the consumer of the provided note and status buttons. Its usage is in the template, which isn't visible here.
- **`../composables/use-note-transition.ts`**: the same composable the detail screen uses for status changes.
- **`../tests/note-edit-view.spec.ts`**: the spec for this view.
- **`src/infrastructure/utils/logger.ts`**, **`AccountExportDownload.vue`**, **`TwoFactorChallenge.vue`**: graph neighbors, but no direct interaction is visible in the shown content.
- **Shared infrastructure and UI**: session store, `useMissingRecord`, `usePageGone`, `useAxiosUploadProgress`, `singleFlight`, error helpers (`isAnswered`, `absentIs`), and the `ItemDetailLayout`, `CardDetail`, `RecordAsideCard`, `FormImageUpload` and `InlineErrorAlert` components.

## Notes
- After a save lands, a 412 may follow a stored first try. So `refused()` is called only for answered errors that are not 412, 502 or 504. Those statuses say nothing about whether the write was stored.
- A failed cover upload after a successful text save reports `error-cover` through `reportFormError`.
- If the page was left during the save (`pageGone()`), the error is reported without trying to map it to fields.
- `watchNote` takes the note by id and not from the store's selection, because a failed read drops the selection and the form would lose its comparison baseline.
- Conditional-write background: `docs/understand/request-flow-strategies.md#conditional-writes`.

---
source: src/modules/notes/views/NoteEdit.vue
source_sha256: 61e53fce284bd9e8406dafdf244fc22dbda87bb5eddf1a49f6a2b0b1924115e8
context_sha256: 209d8fdfe4669013c19473a1e742a88fc48c308671db8b4ce4d417b474ee547d
generated_at: 2026-12-29T05:11:39.673589+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteEdit.vue

## Purpose
Edit screen for a single note (component name `NoteEditPage`). It shows the note by route `id`, lets the user change the title, body and cover image, and saves only the changed fields. It handles a stale record (HTTP 412) with a "reload latest" flow. The status is not a form field. Status moves go through the server's own transitions, and "Save and publish" saves unsaved text first. The form is disabled when the row's `actions.update` is `false`.

## Key elements
- **`id` prop**: the route note id.
- **`watchNote(() => id, …)`**: loads the note into `currentNote` and `loadError`. It re-reads on opening and on id change, with `staleTime: 0` so text and ETag arrive together. `onError` is `useMissingRecord()`, which handles 404/403 by routing to the Error page.
- **`formState`**: `useStructureFormValidation` with `noteFormSchema` over `{ title, body, imageUpload }`. It revalidates on locale change and toasts `generic.fix-errors` when the form is invalid.
- **`useLeaveGuard(isDirty, () => session.isAuth)`**: warns before unsaved edits are lost.
- **`holdWhileSubmitting`**: fills the form from the record. It never overwrites unsaved words, and it exposes `conflict`, `saved` and `refused`. Its landing callback clears stale and error state, then toasts success, or warns if the first half of "Save and publish" landed without an answer (`publishAfterLanding`).
- **`submitForm(thenPublish)`**:
  - Validates the form, builds the changed fields with `toRequestBody('UpdateNoteByIdBody', …)`, and calls `updateNote`.
  - If a cover file was picked, uploads it separately with `setCover` via `trackUpload`, then clears `imageUpload`.
  - It returns `false` and sends nothing when there is a `conflict`. It resolves to `false` on failure.
  - The error path calls `refused()` for definite answers, but not for 412, 502 or 504. It uses a cover-specific error message if the text had already saved, and reports a plain error if the page is gone. Otherwise it tries `handleStaleSave`, then falls back to `applyServerErrors`.
- **`useStaleRecord`**: provides `isStale`, `handle`, `reloadLatest` and `clear`. Reloading forces `fetchNote` and resets the form.
- **`mayEdit`**: `currentNote.actions.update !== false`.
- **`useNoteTransition`**: provides `changeStatus`, `busy` and `error`.
- **`saveAndPublish`**: a `singleFlight` that sets `publishing`, runs `submitForm(true)`, then `changeStatus('publish', …)` only if the save succeeded.
- **`provideNote({...})`**: exposes the note, busy state, unsaved flag, locked flag (`conflict`) and a `changeStatus` to descendants. A `publish` event on a dirty form is routed through `saveAndPublish`.
- **`loadFailed` / `retryLoad`**: `loadFailed` is true when the note never loaded and there is a load error. `retryLoad` forces a re-fetch without reporting the error again, since the watcher already does.
- **`heroTitle`, `asideFields`**: the hero heading, and the created/updated timestamps for the aside card.
- **Template**: `ItemDetailLayout` with `ItemDetailHero`, plus other UI components. Their wiring is not shown in the visible part of the file.

## Relationships
- **`store.ts`**: `useNoteStore` provides `watchNote`, `updateNote`, `setCover`, `fetchNote` and the `loading` ref.
- **`schemas.ts`**: `noteFormSchema` validates the form.
- **`provided.ts`**: `provideNote` shares note state and actions with descendant components, such as `NoteStatusActions`.
- **`components/NoteStatusActions.vue`**: imported here. It renders the server-listed status moves and uses the provided note context.
- **`composables/use-note-transition.ts`**: `useNoteTransition` supplies `changeStatus`, `busy` and the status error. The detail screen uses the same composable.
- **`tests/note-edit-view.spec.ts`**: the spec for this view.
- **`infrastructure/utils/logger.ts`**: a graph neighbor, but the visible portion of this file doesn't use it.

## Notes
- Two `<script>` blocks are needed: the plain one only sets the component `name`, because `<script setup>` cannot.
- Only changed fields are sent: `toRequestBody` diffs against the loaded record.
- The title and body save and the cover upload are two separate requests. A cover failure after a successful text save is reported with its own message (`error-cover`).
- The note is read by id rather than from the store's selection, because a failed read drops the selection and with it what the form is compared to.
- See `docs/understand/request-flow-strategies.md#conditional-writes` for the conditional-write strategy.

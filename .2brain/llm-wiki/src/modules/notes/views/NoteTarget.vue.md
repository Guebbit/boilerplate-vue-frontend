---
source: src/modules/notes/views/NoteTarget.vue
source_sha256: 0d326a31aa96f40d334ad12fec0dde808d848e093d45d557a346da243741a2d6
context_sha256: 44836fbdcb8039e4b12eeba6961d151cf42787376c2b7592d5bae6d6b6a606a4
generated_at: 2026-12-14T11:01:45.958941+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteTarget.vue

## Purpose
Detail screen (`NoteTargetPage`) for a single note. It reads the note from the store by route `id`, lays it out with the shared detail skeleton, and shows only the controls the record's own `actions` allow. It also provides the note and a status-change function to `NoteStatusActions`, and handles deletion itself.

## Key elements
- **Two script blocks**: a plain `<script>` sets `name: 'NoteTargetPage'` (for devtools and `<KeepAlive>`), and `<script setup>` holds the logic.
- **`id` prop**: optional route note id.
- **`watchNote(() => id, { onError: onMissingRecord })`**: selects and hydrates the note when the id changes. A 404 or 403 goes to the Error page through `useMissingRecord()`.
- **`currentNote`**: taken from `useNoteStore()` via `storeToRefs`.
- **`useNoteTransition(() => id)`**: returns `changeStatus`, `busy` and `error` (`statusError`).
- **`provideNote({ note, changeStatus, busy })`**: the providing half of the provide/inject pair. Descendants get the note and the status mutation without touching the store.
- **`heroTitle`**: the note title, falling back to the route id, then to the page title.
- **`handleDelete`**: wrapped in `singleFlight`. It opens a confirm dialog (`useDialogStore().confirm`) and, if accepted, calls `deleteNote(id)`. On success it shows a toast and navigates to `NotesList`. On failure it calls `reportDeleteError`.
- **`useBlockingError()`**: gives `deleteError`, `reportDeleteError` and `clearDeleteError` for the delete button's own error state.
- **`publicationText`**: localized sentence built from `publicationOf(note)` (`state`, `firstPublishedAt`) and `formatDateTime`.
- **`asideFields`**: rows for the aside card (publication, created at, updated at).
- **`translationsTo`**: `linkIfRouted(router, 'EntityTranslations', { entityType: 'note', id })`. It is undefined if the build has no such route.
- **`historyTo`**: from `useHistoryLink(() => id)`.
- **Template**: `ItemDetailLayout` with hero, a status stat, a details card (body, owner, optional cover via `LazyImage`), the `NoteStatusActions` section, an aside `RecordAsideCard`, and an actions bar.

## Relationships
- **`src/modules/notes/components/NoteStatusActions.vue`**: rendered inside the details card, in a status section shown only when the note's `actions` allow publishing, archiving or unarchiving. It receives data through `provideNote`, not props.
- **`src/modules/notes/composables/use-note-transition.ts`**: supplies `changeStatus`, `busy` and the status error. A failure shows in an `InlineErrorAlert` next to the buttons.
- **`src/modules/notes/domain/index.ts`**: `publicationOf` is imported from here. The publication logic itself lives in `src/modules/notes/domain/publication.ts`.
- **`src/modules/notes/provided.ts`**: exports `provideNote`.
- **`src/modules/notes/store.ts`**: `useNoteStore` supplies `watchNote`, `deleteNote` and `currentNote`.
- **Tests**: `src/modules/notes/tests/note-target-confirm-once.spec.ts`, `note-target-history.spec.ts` and `note-target-links.spec.ts` cover this page. Going by their names, they cover single confirmation of delete, the history link and the links.

## Notes
- The actions bar is driven by `currentNote.actions`: `update`, `delete`, and the status actions above. The public-page link shows when `status === 'published'`. The translations button also needs `session.can('read', 'Translation')`, and the history button needs `historyTo`.
- Status errors and delete errors each use their own `InlineErrorAlert` (`note-target-status-error`, `note-target-delete-error`) rather than the toast queue. Other outcomes use toasts (`addMessage`).
- While the note loads, the page shows `generic.loading-state` and the status stat shows `—`.
- The `router.push` after delete is deliberately `void`-ed. The file's eslint comment says navigation failures are reported through `router.onError`.

---
source: src/modules/notes/views/NoteTarget.vue
source_sha256: b1fb01cc698f3536bf7217b8c243818a87f88b9d380caf78ac3eeaaabbda7f14
context_sha256: 44836fbdcb8039e4b12eeba6961d151cf42787376c2b7592d5bae6d6b6a606a4
generated_at: 2026-12-29T06:06:42.824016+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteTarget.vue

## Purpose
Detail page for a single note (component name `NoteTargetPage`). It loads the note by route `id`, lays it out with the shared detail skeleton (hero, stats, details card, aside summary, action buttons), and drives its controls from the record's own `actions` flags. It provides the note and a status-change mutation to `NoteStatusActions` and owns the delete flow.

## Key elements
- **Two script blocks**: a plain `<script>` that only sets `name: 'NoteTargetPage'` (for devtools and `<KeepAlive>`), plus `<script setup>` with the logic.
- **`id` prop**: optional route note id.
- **`watchNote(() => id, { onError: onMissingRecord })`**: yields `currentNote` and `loadError`. It re-reads when the id changes. `useMissingRecord` sends a 404 or 403 to the Error page.
- **`loadFailed`**: true only if the note never loaded. A later failed read leaves the note on screen.
- **`retryLoad`**: forced `fetchNote`, with errors swallowed because the watcher already reports them.
- **`useNoteTransition(() => id)`**: returns `changeStatus`, `busy` and `error` (shown as `statusError`). A failure blocks the status buttons in place instead of raising a toast.
- **`provideNote({ note, changeStatus, busy })`**: the provide half of provide/inject. `NoteStatusActions` injects it, so it never touches the store.
- **`heroTitle`**: the note title, else the route id, else the page title string.
- **`handleDelete`**: wrapped in `singleFlight`. It opens a confirm dialog (`useDialogStore`) and calls `deleteNote(id)` if accepted. On success it shows a toast. It then pushes to `NotesList` unless `usePageGone()` reports the user already left. Failures go to `useBlockingError`'s `reportDeleteError`, which gives `deleteError`.
- **`publicationText`**: uses `publicationOf` from the domain to get the state and `firstPublishedAt`. It renders the `note-publication.<state>` i18n string.
- **`asideFields`**: rows for publication, created and updated timestamps, formatted with `formatDateTime`.
- **`translationsTo`** (via `linkIfRouted`, targeting `EntityTranslations`) and **`historyTo`** (via `useHistoryLink`): optional links, present only if the route exists in the build. `historyTo` is also absent when the viewer may not enter the screen.
- **Template**: `ItemDetailLayout` with slots `hero`, `stats` (status stat), `aside` (`RecordAsideCard`) and `actions`. The details card shows body, owner (`userId`) and an optional cover `LazyImage`. The status section with `NoteStatusActions` and `InlineErrorAlert` renders only if `actions.publish`, `archive` or `unarchive` is set. The action buttons are edit (`actions.update`), translations, open public (when status is `published`), history and delete (`actions.delete`). The delete button's markup is cut off in the provided source.

## Relationships
- `components/NoteStatusActions.vue`: rendered here and reads the note, `changeStatus` and `busy` that this page provides.
- `provided.ts`: supplies `provideNote`.
- `composables/use-note-transition.ts`: supplies the status transition logic, including its busy and error state.
- `store.ts`: supplies `useNoteStore` with `watchNote`, `fetchNote` and `deleteNote`.
- `domain/index.ts` (and `domain/publication.ts` behind it): supplies `publicationOf`.
- `tests/note-target-confirm-once.spec.ts`, `note-target-history.spec.ts` and `note-target-links.spec.ts`: specs for this page. Their names suggest they cover the single-confirmation delete, the history link and the conditional links.

## Notes
- The note is read by id and not taken from the store's selection, because a failed read drops that selection.
- Visibility of the edit, status and delete controls follows `currentNote.actions`. The translations button also needs `session.can('read', 'Translation')`.
- Navigation errors from `router.push` after a delete are deliberately not handled locally. The router's `onError` reports them.
- Tests can hook into `data-test` attributes such as `note-target-status`, `note-publication`, `note-go-to-edit`, `note-translations`, `note-open-public`, `note-history` and `note-target-status-error`.

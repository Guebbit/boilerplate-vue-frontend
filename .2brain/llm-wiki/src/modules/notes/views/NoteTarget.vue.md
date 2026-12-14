---
source: src/modules/notes/views/NoteTarget.vue
source_sha256: 0d326a31aa96f40d334ad12fec0dde808d848e093d45d557a346da243741a2d6
context_sha256: f44516e156573f3c5988f2d68909c7ea968bdb7089bb2cf21d83afb6f858a7d6
generated_at: 2026-12-14T08:26:04.221692+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteTarget.vue

## Purpose
Detail page for a single note (component name `NoteTargetPage`). It selects and hydrates the note from the route `id`, lays it out with the shared detail layout components, and exposes the actions the note's own `actions` flags allow: edit, publish/archive/unarchive, delete, and navigation links.

## Key elements
- **`id` prop**: the optional route note id. It drives hydration, the hero eyebrow and every link.
- **`watchNote(() => id, { onError: onMissingRecord })`**: selects and hydrates the note whenever the id changes. A 404 or 403 goes to the Error page through `useMissingRecord()`.
- **`currentNote`**: the displayed note, taken from the note store through `storeToRefs`.
- **`useNoteTransition(() => id)`**: returns `changeStatus`, `busy` and `error` (renamed `statusError`) for the status buttons.
- **`provideNote({ note, changeStatus, busy })`**: provides the note and the status mutation to descendants, so `NoteStatusActions` never touches the store.
- **`handleDelete`**: wrapped in `singleFlight`. It opens a confirmation dialog through `useDialogStore().confirm`. If the user accepts, it calls `deleteNote(id)`, shows a success toast and pushes to `NotesList`. A failure goes to `reportDeleteError` and shows inline through `useBlockingError`.
- **`heroTitle`**: the note title, falling back to the route id, then to the page title.
- **`publicationText` / `asideFields`**: the localized publication sentence, built from `publicationOf(note)` and `formatDateTime`. `asideFields` feeds the aside card with the publication, created and updated rows.
- **`translationsTo` / `historyTo`**: optional links. They are built with `linkIfRouted` and `useHistoryLink`, and are absent when the build has no such screen or the viewer may not enter it.
- **Template**: `ItemDetailLayout` with hero, status stat, details card (body, owner, optional cover through `LazyImage`), a status section, an aside summary card, and an actions slot. The actions slot holds the buttons for edit, translations, open public (only when `status === 'published'`), history, delete and back to list.

## Relationships
- `src/modules/notes/components/NoteStatusActions.vue`: rendered inside the details card only when the note's `publish`, `archive` or `unarchive` action flag is set. It consumes the provided note, `changeStatus` and `busy`.
- `src/modules/notes/composables/use-note-transition.ts`: supplies `changeStatus`, `busy` and `error` for the status controls.
- `src/modules/notes/provided.ts`: `provideNote` is the providing half of the provide/inject pair.
- `src/modules/notes/store.ts`: `useNoteStore` supplies `watchNote`, `deleteNote` and `currentNote`.
- `src/modules/notes/domain/index.ts` and `src/modules/notes/domain/publication.ts`: `publicationOf` gives the publication `state` and `firstPublishedAt`.
- `src/modules/notes/tests/note-target-confirm-once.spec.ts` and `src/modules/notes/tests/note-target-links.spec.ts`: specs for this page's delete confirmation and its links.

## Notes
- Two `<script>` blocks are used: a plain one that only declares the component `name`, and `<script setup>` for the logic.
- Controls are gated by the record's own `actions` flags (`update`, `delete`, `publish`, `archive`, `unarchive`). The translations button also requires `session.can('read', 'Translation')`.
- Status failures and delete failures use inline blocking alerts (`InlineErrorAlert`) instead of toasts. Only the delete success message uses a toast.
- A 409 on a status change re-reads the record, per the comment on `useNoteTransition`.
- While the note loads, the page shows placeholders: the status stat shows "—" and the details card shows a loading message.

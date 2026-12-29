---
source: src/modules/notes/views/NoteTarget.vue
source_sha256: 4b5d9d80292de8f8f4bfeac2036694f0b139f5a9e71ccce27fdbf0d07bb33b8b
context_sha256: f44516e156573f3c5988f2d68909c7ea968bdb7089bb2cf21d83afb6f858a7d6
generated_at: 2026-12-29T05:11:59.875072+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NoteTarget.vue

## Purpose
Detail screen for a single note, routed by `id`. It loads the note from the cache, lays it out with the shared detail skeleton (hero, stats, details card, aside, actions), and owns the delete flow. It also provides the note and a status-change function to `NoteStatusActions` through provide/inject.

## Key elements
- **Component name**: a separate `<script>` block sets `name: 'NoteTargetPage'`, because `<script setup>` cannot declare a name.
- **`id` prop**: optional route note id.
- **`currentNote` / `loadError`**: from `watchNote(() => id, { onError: onMissingRecord })`. The note is re-read when the id changes. `onMissingRecord` (`useMissingRecord`) sends a 404 or 403 to the Error page.
- **`loadFailed`**: true only when the note never loaded and there is an error. A later failed read leaves the note already on screen.
- **`retryLoad`**: calls `fetchNote(id, { forced: true })` and swallows the error, because the watcher already reports it.
- **`useNoteTransition`**: returns `changeStatus`, `busy` and `error` (`statusError`). The error is shown inline in the status section, not as a toast.
- **`provideNote({ note, changeStatus, busy })`**: the providing side of the provide/inject pair. Descendants such as `NoteStatusActions` use it, so they never touch the store.
- **`heroTitle`**: the note title, else the route id, else the translated page title.
- **`handleDelete`**: wrapped in `singleFlight`.
  - It asks for confirmation through `useDialogStore().confirm`.
  - If accepted, it clears the delete error and calls `deleteNote(id)`.
  - On success it shows a toast. Unless `usePageGone()` says the user already left, it navigates to `NotesList`.
  - On failure it calls `reportDeleteError`, so the error blocks the delete button in place (`useBlockingError`).
- **`publicationText`**: uses `publicationOf` from the domain to build the localized `note-publication.<state>` sentence, with the first-published date.
- **`asideFields`**: rows for publication, created and updated dates, formatted with `formatDateTime`.
- **`translationsTo`**: a `linkIfRouted` link to `EntityTranslations`. It is undefined if the build has no such route.
- **`historyTo`**: from `useHistoryLink`.
- **Template**: uses `ItemDetailLayout`, `ItemDetailHero`, `CardMaterialStat` (status), `CardDetail` (body and optional cover via `LazyImage`), and `RecordAsideCard`.
  - `NoteStatusActions` and `InlineErrorAlert` render only if the note's `actions` allow publish, archive or unarchive.
  - The action buttons are edit, translations, open public, history and delete. They are gated as listed in Notes.

## Relationships
- **`components/NoteStatusActions.vue`**: rendered in the status section. It receives the note and `changeStatus` through the provide/inject pair, not through props.
- **`composables/use-note-transition.ts`**: supplies `changeStatus`, `busy` and `statusError`.
- **`provided.ts`**: supplies `provideNote`.
- **`store.ts`**: `useNoteStore` supplies `watchNote`, `deleteNote` and `fetchNote`.
- **`domain/index.ts`** (and `domain/publication.ts`): `publicationOf` gives the publication state and first-published date.
- **Tests**: `tests/note-target-confirm-once.spec.ts` and `tests/note-target-links.spec.ts` cover this page. I haven't read them, so I don't know exactly what they assert.

## Notes
- Button visibility follows the note's own `actions` flags (`update`, `delete`, and the status ones).
- The "open public" button requires `status === 'published'`.
- The translations button also requires `session.can('read', 'Translation')`.
- The history button depends on `useHistoryLink` returning a link.
- The note is read by id and not from the store's selection, because a failed read drops the selection.
- Status errors and delete errors block their own controls in place. They do not go through the toast queue. Only the delete success message uses `addMessage`.
- There is a `no-floating-promises` ESLint suppression on `router.push`. It says vue-router reports failed navigations through `router.onError`.

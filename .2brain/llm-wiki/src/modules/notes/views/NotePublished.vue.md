---
source: src/modules/notes/views/NotePublished.vue
source_sha256: cfd0c07badfdb56dc2d37c62701a2e4a03856c6e207e2315a821cb4401f86c53
context_sha256: 5c6c8a31801f5a5a6cc87318721faf35148229b118878b3904fd5cc6486ee9e0
generated_at: 2026-12-29T05:11:48.985508+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotePublished.vue

## Purpose
Public page that shows a single published note, read through a call that needs no session. It keeps the result in local component state, apart from the signed-in cache. A draft, an archived note or a missing id all lead to the "Page not found" outcome, even for the author or staff, who can see those notes on the server.

## Key elements
- **Named script block**: the plain `<script>` exports `name: 'NotePublishedPage'`, because `<script setup>` can't declare a name. The name is used by devtools and `<KeepAlive>`.
- **`id` prop** (optional string): the route note id.
- **`fetchPublished`**: the action from `useNoteStore()`. It loads the note by id.
- **`note`** (`ref<Note>`): the displayed note. It is `undefined` while loading.
- **`loadFailed`**: set when the read fails or returns nothing. It drives the layout's failed state.
- **`attempt`**: a counter that "Try again" increments (`@retry`) to re-run the read for the same id.
- **`watch([() => id, attempt], …, { immediate: true })`**: this does the loading.
  - It resets `note` and `loadFailed`, then returns early if there is no id.
  - It calls `fetchPublished(id)`.
  - A falsy result sets `loadFailed`.
  - A note with `status === 'published'` is stored in `note`.
  - Any other status calls `onMissingRecord({ status: 404 })`.
  - A rejection sets `loadFailed` and passes the error to `onMissingRecord(error)`.
  - The `onCleanup` flag `left` makes late answers be ignored after the id changes or the page unmounts.
- **`useMissingRecord()`**: provides `onMissingRecord`, which opens the Error page on a 404 instead of leaving the placeholders on screen.
- **Template**: `ItemDetailLayout` (accent `secondary`) wraps these parts.
  - An `ItemDetailHero` with a `NotebookPen` icon. Its title is the note title, or the i18n `note-published-page.page-title` while loading.
  - A `CardDetail`. While loading it shows `generic.loading-state`.
  - Once loaded, the `CardDetail` shows an optional `LazyImage` cover (`imageUrl`, `thumbnailUrl`) and the body (`data-test="note-published-body"`, `whitespace-pre-line`).
  - It also shows a "published on" line that uses `formatDateTime(note.publishedAt)`.

## Relationships
- **`../store` (`src/modules/notes/store.ts`)**: supplies `useNoteStore().fetchPublished`, the only data source for this view.
- **`src/modules/notes/tests/note-published-view.spec.ts`**: the spec for this view.
- **Other imports**: `useMissingRecord` and `formatDateTime` from `@/infrastructure/utils`, UI components from `@/ui` (`LazyImage`, `ItemDetailLayout`, `ItemDetailHero`, `CardDetail`), and the `Note` type from `@types`.

## Notes
- The status check on the client matters. The server may return drafts and archived notes to authorized users, so the view itself turns them into a 404 to show only what readers see.
- A falsy result from `fetchPublished` is treated as a cancelled read, not as a verdict on the note. It sets `loadFailed` and does not trigger the Error page.
- The cover alt text uses the `note-target-page.cover-alt` key, which belongs to a different page's namespace.
- The module header comment says to delete the file if the module has nothing public.

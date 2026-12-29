---
source: src/modules/notes/views/NotePublished.vue
source_sha256: cfd0c07badfdb56dc2d37c62701a2e4a03856c6e207e2315a821cb4401f86c53
context_sha256: 5c6c8a31801f5a5a6cc87318721faf35148229b118878b3904fd5cc6486ee9e0
generated_at: 2026-12-29T06:06:31.102744+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotePublished.vue

## Purpose
Public page that shows one published note by route id. It reads the note through the store's `fetchPublished`, which needs no session, and keeps the result in local component state instead of the signed-in cache. Only notes with status `published` are shown. A draft, an archived note or an unknown id all lead to the Error page, even for the author or staff.

## Key elements
- **Dual `<script>` blocks**: the plain block exports `name: 'NotePublishedPage'`, which gives devtools and `<KeepAlive>` a stable name. The `<script setup>` block holds the logic.
- **`id` prop** (optional string): the note id from the route.
- **`fetchPublished`**: store action from `useNoteStore()`, used to load the note.
- **`note`** (`ref<Note>`): the loaded note. It is `undefined` while loading.
- **`loadFailed`** (`ref<boolean>`): set when the read fails or returns nothing. It is passed to `ItemDetailLayout` as `:failed`.
- **`attempt`** (`ref<number>`): incremented by the layout's `@retry` event to re-run the load for the same id.
- **`onMissingRecord`**: comes from `useMissingRecord()`. It routes a 404 to the Error page.
- **`watch([() => id, attempt], …, { immediate: true })`**: clears `note` and `loadFailed`, then fetches.
  - If `fetchPublished` resolves with a falsy value, it sets `loadFailed`.
  - If it resolves with a note whose `status === 'published'`, it sets `note`.
  - If it resolves with any other status, it calls `onMissingRecord({ status: 404 })`.
  - If it rejects, it sets `loadFailed` and passes the error to `onMissingRecord`.
  - Each run registers an `onCleanup` that sets a `left` flag. Late answers after an id change or unmount are ignored.
- **Template**: `ItemDetailLayout` (accent `secondary`) with an `ItemDetailHero` and a `CardDetail`.
  - The hero shows the note title, or the `note-published-page.page-title` translation while loading. It uses a `NotebookPen` icon.
  - The card shows an optional `LazyImage` cover, the body in a `whitespace-pre-line` paragraph (`data-test="note-published-body"`) and a "published on" line formatted with `formatDateTime(note.publishedAt)`.
  - While `note` is unset, the card shows `generic.loading-state`.

## Relationships
- **`../store` (`src/modules/notes/store.ts`)**: supplies `useNoteStore().fetchPublished`, the only data source for this view.
- **`src/modules/notes/tests/note-published-view.spec.ts`**: the spec for this view.
- Shared infrastructure and UI imports:
  - `useMissingRecord`
  - `formatDateTime`
  - `LazyImage`
  - `ItemDetailLayout`
  - `ItemDetailHero`
  - `CardDetail`
- The `Note` type comes from `@types`.

## Notes
- A non-published note gets a synthetic 404 through `onMissingRecord({ status: 404 })`, not the retry state. Only a falsy result or a thrown error sets `loadFailed`.
- A falsy result from `fetchPublished` is treated as a cancelled read, not as a verdict on the note, so it shows the failed/retry state instead of the Error page.
- The cover image alt text uses the key `note-target-page.cover-alt`, from another page's namespace. The other strings use `note-published-page.*`.
- The module header says to delete the file if the module has nothing public. It links to `docs/understand/request-flow.md`.

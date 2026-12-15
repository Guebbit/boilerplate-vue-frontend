---
source: src/modules/notes/views/NotePublished.vue
source_sha256: 5c96e22afbe9bdc1cf1a881fab00fa494896724d503df1c7a1e85fa6428daa2e
context_sha256: 5c6c8a31801f5a5a6cc87318721faf35148229b118878b3904fd5cc6486ee9e0
generated_at: 2026-12-14T10:57:48.380214+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotePublished.vue

## Purpose
Public-facing Vue page that shows a single published note. It reads the note through a session-free store call and keeps the result in local component state, separate from the signed-in cache. A draft, an archived note or an unknown id all answer 404, which sends the user to the Error page.

## Key elements
- **Named component block**: a plain `<script>` block exports `name: 'NotePublishedPage'`. This gives devtools and `<KeepAlive>` a stable name, since `<script setup>` can't declare one.
- **`id` prop**: optional string, the route note id.
- **`note`**: a `ref<Note>()`. It is `undefined` while loading.
- **`fetchPublished`**: store action from `useNoteStore()`.
- **`onMissingRecord`**: from `useMissingRecord()`. It handles a failed fetch by opening the Error page.
- **`watch(() => id, …, { immediate: true })`**: on each id change it clears `note`. If the id is set, it calls `fetchPublished(id)` and assigns the result to `note`. Errors go to `onMissingRecord`.
- **Template**: `ItemDetailLayout` (accent `secondary`) with an `ItemDetailHero` and a `CardDetail`.
  - The hero title is the note title, or `note-published-page.page-title` before load. It uses a `NotebookPen` icon and an empty description.
  - The card shows an optional `LazyImage` (`imageUrl`, with `thumbnailUrl` as the thumbnail), the body, and a "published on" line using `formatDateTime(note.publishedAt)`.
  - While `note` is unset, it shows `generic.loading-state`.

## Relationships
- `../store` (`src/modules/notes/store.ts`): provides `useNoteStore` and its `fetchPublished` action, which this view uses to load the note.
- `src/modules/notes/tests/note-published-view.spec.ts`: the spec for this view. It exercises the page's behavior. Its contents aren't visible here.
- Shared infrastructure and UI: `useMissingRecord` and `formatDateTime` from `@/infrastructure/utils`, and `LazyImage`, `ItemDetailLayout`, `ItemDetailHero` and `CardDetail` from `@/ui`. The `Note` type comes from `@types`.

## Notes
- **Stale responses are ignored.** The watcher registers `onCleanup` to set a `left` flag, so a response that arrives after the id changed or the component unmounted neither sets `note` nor triggers the Error page.
- **Cover alt text** uses the i18n key `note-target-page.cover-alt`, not a `note-published-page.*` key. This looks borrowed from another page.
- **Body rendering**: the body is rendered with `whitespace-pre-line`, so line breaks are kept.
- **Test hooks**: the root element has `id="note-published-page"`, and the body paragraph has `data-test="note-published-body"`.
- The `@module` doc comment says to delete the file if the module has nothing public.

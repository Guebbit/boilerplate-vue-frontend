---
source: src/modules/notes/views/NotePublished.vue
source_sha256: 5c96e22afbe9bdc1cf1a881fab00fa494896724d503df1c7a1e85fa6428daa2e
context_sha256: 5c6c8a31801f5a5a6cc87318721faf35148229b118878b3904fd5cc6486ee9e0
generated_at: 2026-12-14T08:25:48.135605+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/views/NotePublished.vue

## Purpose
Public-facing page that displays a single published note. It reads the note through the store's `fetchPublished` call and keeps the result in local component state. A draft, an archived note or an unknown id all come back as a 404, which sends the user to the Error page.

## Key elements
- **Named component block** (`<script>`): sets `name: 'NotePublishedPage'`, because `<script setup>` cannot declare a component name.
- **`id` prop** (optional string): the route note id.
- **`note` ref**: holds the `Note`, and is `undefined` while loading.
- **`fetchPublished`**: store action taken from `useNoteStore()`.
- **`onMissingRecord`**: handler from `useMissingRecord()` that is called when the fetch fails (the 404 case).
- **`watch` on `id`** (`immediate: true`):
  - It clears `note` on every run.
  - It returns early when `id` is falsy.
  - It calls `fetchPublished(id)`.
  - It uses `onCleanup` to set a `left` flag. A response that arrives after the id changed or the page unmounted neither sets `note` nor calls `onMissingRecord`.
- **Template**:
  - `ItemDetailLayout` (accent `secondary`) wraps an `ItemDetailHero` and a `CardDetail`.
  - The hero title is `note.title`, falling back to `note-published-page.page-title`. Its icon is `NotebookPen`.
  - Once loaded, the card shows an optional `LazyImage` (with thumbnail, 320×200), the body in a `<p data-test="note-published-body">` with `whitespace-pre-line`, and a "published on" line formatted with `formatDateTime(note.publishedAt)`.
  - Until then it shows `generic.loading-state`.

## Relationships
- `../store` (`src/modules/notes/store.ts`): provides `useNoteStore` and its `fetchPublished` action, which is the only data source.
- `src/modules/notes/tests/note-published-view.spec.ts`: the spec for this view.
- Shared pieces imported from `@/infrastructure/utils` (`useMissingRecord`, `formatDateTime`) and `@/ui` (`LazyImage`, `ItemDetailLayout`, `ItemDetailHero`, `CardDetail`).

## Notes
- The module doc says this screen is a public one: it uses a call that needs no session, and holds the result locally rather than in the signed-in cache.
- The cover image alt text uses the `note-target-page.cover-alt` i18n key, not a `note-published-page.*` key.
- The hero `description` is passed as an empty string.
- The module doc points to `docs/understand/request-flow.md` and says to delete the file if the module has nothing public.

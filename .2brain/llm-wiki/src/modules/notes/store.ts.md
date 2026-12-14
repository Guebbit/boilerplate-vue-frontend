---
source: src/modules/notes/store.ts
source_sha256: 9c4226046a42faa247d85384ce93d93d2a33d80cf12cc1a961e5dad9c5db7d0c
context_sha256: 4f89c1e0015b3f21a19c8ae1125dea8cb3170400386e7d6e6f3a957de1198a30
generated_at: 2026-12-14T08:21:38.303837+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/store.ts

## Purpose
The Pinia store for the notes domain. It holds note state and makes every call to the generated API client for notes. It uses the toolkit's `useStructureCrudApi` for the generic reads and writes, and adds hand-written actions for what doesn't fit: lifecycle transitions, the cover upload, the public read, and a retry-safe create.

## Key elements
- **`useNoteStore`**: the `defineStore('note', …)` setup store. It is the file's main export.
- **`NoteEvent`**: the type `'publish' | 'archive' | 'unarchive'`. Each event maps to its own server door (`POST /notes/{id}/<event>`) through the internal `EVENT_DOORS` table. The server reports which events are open through `Note.actions`.
- **`NoteFilters`**: the list search criteria `{ text?, status?, sort? }`. Pagination is not included because the toolkit's search state owns it. `sort` is a CSV of JSON:API sort tokens.
- **Generic CRUD, from `useStructureCrudApi`** (resource key `'note'`, shared `queryClient`):
  - Cache and selection: `notes`, `notesList`, `getNote`, `addNoteRecord`, `selectedNoteId`, `currentNote`.
  - Search and paging state: `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `pageItemList`.
  - Actions: `fetchNote`, `watchNote`, `watchNotesSearch`, `updateNote`, `deleteNote`.
- **`createNote(data, options?)`**: wraps the generic `createOne` with an `Idempotency-Key`, via `useIdempotencyKey` and `sendKeyed`. The created record still lands in the cache.
- **`transitionNote(id, event)`**: calls the event's door, then replaces the cached record with the answer through `editNoteRecord`. The answer carries the new `actions`.
- **`setCover(id, imageUpload, options?)`**: uploads the image through `replaceNoteCover`, a multipart route. The returned note replaces the cached record.
- **`fetchPublished(id)`**: reads a note through `getNoteById` for the public screen.

## Relationships
- **Consumers**: `src/modules/notes/views/NoteCreate.vue`, `src/modules/notes/views/NoteEdit.vue` and `src/modules/notes/views/NotePublished.vue` are note views. `src/modules/notes/components/NoteStatusActions.vue` and `src/modules/notes/composables/use-note-transition.ts` are the status UI and transition logic. The `NoteEvent` type and `transitionNote` fit the last two. The exact wiring is not visible from this file.
- **`src/modules/notes/index.ts` and `src/modules/notes/provided.ts`**: module-level files that sit beside the store in the dependency graph.
- **Tests**: `src/modules/notes/tests/store.spec.ts` covers the store directly. The view, component, composable and other `note-*` specs exercise it indirectly.
- **External calls**:
  - The generated client from `@api`: `listNotes`, `getNoteById`, `createNote`, `updateNoteById`, `deleteNoteById`, `replaceNoteCover`, `publishNote`, `archiveNote`, `unarchiveNote`.
  - Shared infrastructure helpers: a query client, idempotency helpers (`useIdempotencyKey`, `sendKeyed`) and `sortTokensOf`.

## Notes
- **Idempotent create**: a lost connection or `IDEMPOTENCY_IN_FLIGHT` resends the same key, so a lost response never creates two drafts. Any answer, a 5xx included, mints a fresh key.
- **PATCH semantics**: `update` sends only the fields the edit form holds, and omitted fields stay as they are.
- **Public read is not cached**: `fetchPublished` bypasses the record cache. A stranger's read and an owner's list are different answers.
- **Wrapped actions**: `transitionNote`, `setCover` and `fetchPublished` run inside `fetchAny`, the toolkit's generic wrapper. `createOne` and `updateOne` are renamed on export (`createNote`, `updateNote`). `editNoteRecord` is not exposed from the store.
- The store's header points to the users store as the pattern it follows and to `docs/understand/state-and-routing.md`.

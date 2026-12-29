---
source: src/modules/notes/store.ts
source_sha256: a9dc6b6dacce15ea88282f89592224646ae39c7044acba0f303b9e5dc64b1dc4
context_sha256: 4f89c1e0015b3f21a19c8ae1125dea8cb3170400386e7d6e6f3a957de1198a30
generated_at: 2026-12-29T05:11:17.466190+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/store.ts

## Purpose
The Pinia store for the notes domain. It holds note state and makes every call to the generated API client. Generic CRUD, search and pagination come from the toolkit's `useStructureCrudApi`. Hand-written actions cover what doesn't fit that shape: lifecycle transitions, the cover image, the public read, and an idempotent create.

## Key elements
- **`useNoteStore`**: the `defineStore('note', …)` setup store. It exposes the cache (`notes`, `notesList`, `getNote`, `addNoteRecord`), the selection (`selectedNoteId`, `currentNote`), and the search and pagination state (`filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `totalItems`, `pageItemList`, `isPlaceholder`). It also exposes the actions `fetchNote`, `watchNote`, `watchNotesSearch`, `createNote`, `updateNote`, `deleteNote`, `transitionNote`, `setCover` and `fetchPublished`.
- **`NoteEvent`**: the type `'publish' | 'archive' | 'unarchive'`. Each event is its own server route (`POST /notes/{id}/<event>`). The server reports which are open through `Note.actions`.
- **`NoteFilters`**: search criteria (`text`, `status`, `sort`) without pagination. `sort` is the API's JSON:API sort grammar as one CSV string, the form a URL holds.
- **`createNote(data, options?)`**: wraps the generic `createOne` with an `Idempotency-Key` through `sendKeyed` and `useIdempotencyKey`. A lost connection or `IDEMPOTENCY_IN_FLIGHT` resends the same key. Any answer, including a 5xx, mints a fresh key. The created record still lands in the cache.
- **`transitionNote(id, event)`**: calls the generated door for the event (`publishNote`, `archiveNote` or `unarchiveNote`). It replaces the cached record with the response, which carries the new `actions`.
- **`setCover(id, imageUpload, options?)`**: uploads the cover through the multipart `replaceNoteCover` route. The returned whole note replaces the cached record.
- **`fetchPublished(id)`**: reads a note through `getNoteById` for the public screen. The result is not written to the signed-in cache.

## Relationships
- **API and infrastructure**: it uses the generated client (`@api`: `listNotes`, `getNoteById`, `createNote`, `updateNoteById`, `deleteNoteById`, `replaceNoteCover`, `publishNote`, `archiveNote`, `unarchiveNote`, `NoteSortItem`). It also uses `queryClient`, the idempotency helpers, `sortTokensOf` and `orAlreadyGone`.
- **Consumers**: `NoteStatusActions.vue` and `use-note-transition.ts` sit next to the transition action, and `NoteCreate.vue`, `NoteEdit.vue` and `NotePublished.vue` are the views. `index.ts` and `provided.ts` are in the same module. The listed specs, including `store.spec.ts`, test the store and its consumers.

## Notes
- `update` is a PATCH. Omitted fields stay as they are.
- `remove` treats a 404 as "already gone" (for example a press the browser sent twice), unless the note can still be read. The API also answers 404 to a caller who may not delete the note.
- `setCover` and `transitionNote` replace the cached record through `editNoteRecord` and run inside `fetchAny`.
- `fetchPublished` skips the cache because a stranger's read and an owner's list are different answers.
- The store follows the same shape as the users store.
- `resourceKey: 'note'` is what the layout's loading indicator and the query cache know the resource by.

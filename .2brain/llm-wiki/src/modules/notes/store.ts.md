---
source: src/modules/notes/store.ts
source_sha256: a9dc6b6dacce15ea88282f89592224646ae39c7044acba0f303b9e5dc64b1dc4
context_sha256: 0e3dd7f992dffd34ec441aedf90e210d2f80532bd9dc563527b6e89268771897
generated_at: 2026-12-29T06:05:57.323423+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/store.ts

## Purpose
The Pinia store for the notes domain. It holds the notes state and makes every call to the generated API client. The generic CRUD, search and pagination parts come from `useStructureCrudApi` (from `@guebbit/vue-toolkit`). Hand-written actions cover what that helper doesn't: lifecycle transitions, cover upload, the public read, and an idempotent create.

## Key elements
- **`useNoteStore`**: the `defineStore('note', ...)` setup store. This is the main export.
- **`NoteEvent`**: the type `'publish' | 'archive' | 'unarchive'`. Each event is its own server route (`POST /notes/{id}/<event>`), and the server reports which are open through `Note.actions`.
- **`NoteFilters`**: search criteria (`text`, `status`, `sort`) without pagination. `sort` is a CSV of JSON:API sort tokens.
- **Generated CRUD wiring**: `useStructureCrudApi` is configured with `search`, `get`, `create`, `update` and `remove` callbacks, plus `resourceKey: 'note'` and the shared `queryClient`. It supplies the state and actions the store re-exports:
  - State and selectors: `notes`, `notesList`, `getNote`, `addNoteRecord`, `selectedNoteId`, `currentNote`, `filters`, `loading`, the page state, and `isPlaceholder`.
  - Actions: `fetchNote`, `watchNote`, `watchNotesSearch`, `updateNote` and `deleteNote`.
- **`createNote(data, options?)`**: wraps the generic `createOne` with `sendKeyed` and `useIdempotencyKey`. A lost connection or `IDEMPOTENCY_IN_FLIGHT` resends the same `Idempotency-Key`. Any answer, including a 5xx, mints a fresh key.
- **`transitionNote(id, event)`**: calls the generated door for the event (`publishNote`, `archiveNote` or `unarchiveNote`). It replaces the cached record with the response, which carries the new `actions`.
- **`setCover(id, imageUpload, options?)`**: uploads the image through `replaceNoteCover`, a multipart route. It replaces the cached record with the returned note.
- **`fetchPublished(id)`**: reads a note through `getNoteById` for the public screen. It does not write to the cache.

## Relationships
- Depends on `@api` (generated client), `@types`, and the infrastructure helpers `query-client`, `http/idempotency`, `utils/sort` (`sortTokensOf`) and `utils/already-done` (`orAlreadyGone`).
- Used by the notes module's own files: `components/NoteStatusActions.vue`, `composables/use-note-transition.ts`, `views/NoteCreate.vue` and `views/NoteEdit.vue`. `transitionNote` and `NoteEvent` are the natural fit for the status actions and transition composable.
- `index.ts` and `provided.ts` are graph neighbors. The store file shows no direct interaction with either.
- Tested by `tests/store.spec.ts`. The other specs (create, edit, published views, status actions, transition, target confirm/history/links) cover the views and components that sit on top of it.

## Notes
- `update` is a PATCH: omitted fields stay unchanged.
- `remove` treats a 404 as "already gone" (for example a double-sent press) through `orAlreadyGone`. It does this only if the note can't still be read, because the API also answers 404 to a caller who may not delete the note.
- `createNote` and `transitionNote` are the exported names for create and transitions. The raw `createOne` and `fetchAny` are not exported from the store.
- `fetchPublished` is deliberately kept out of the signed-in record cache, because a stranger's read and an owner's list are different answers.
- The file's header doc says the users store is the reference for this shape.

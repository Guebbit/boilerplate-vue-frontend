---
source: src/modules/notes/store.ts
source_sha256: 9c4226046a42faa247d85384ce93d93d2a33d80cf12cc1a961e5dad9c5db7d0c
context_sha256: 0e3dd7f992dffd34ec441aedf90e210d2f80532bd9dc563527b6e89268771897
generated_at: 2026-12-14T10:53:09.079684+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/store.ts

## Purpose
Pinia store for the notes domain. It holds note state and makes every call to the generated API client. The generic list/read/create/edit/delete behavior comes from the toolkit's `useStructureCrudApi`. Hand-written actions cover what doesn't fit: lifecycle transitions, cover upload, the public read, and a retry-safe create.

## Key elements
- `useNoteStore` – the `defineStore('note', …)` setup store. It follows the same shape as the users store.
- `NoteEvent` – type `'publish' | 'archive' | 'unarchive'`. Each event maps to its own server door (`POST /notes/{id}/<event>`).
- `NoteFilters` – list search criteria (`text`, `status`, `sort`), excluding pagination. `sort` is a JSON:API-style CSV string, the form a URL holds.
- `useStructureCrudApi` configuration:
  - `search` calls `listNotes`, with `sort` run through `sortTokensOf(..., NoteSortItem)`.
  - `get`, `create`, `update` and `remove` call the matching generated API functions. `update` is a PATCH, so omitted fields stay unchanged.
  - The options are `resourceKey: 'note'` and the shared `queryClient`.
- Exposed state and cache helpers: `notes`, `notesList`, `getNote`, `addNoteRecord`, `selectedNoteId`, `currentNote`, `filters`, `loading`, `pageCurrent`, `pageSize`, `pageTotal`, `pageItemList`.
- Exposed generic actions: `fetchNote`, `watchNote`, `watchNotesSearch`, `updateNote`, `deleteNote`.
- `createNote(data, options?)` – wraps the generic `createOne` with `sendKeyed` and an `Idempotency-Key` from `useIdempotencyKey`. The record still lands in the cache.
- `transitionNote(id, event)` – calls the event's API function from `EVENT_DOORS`, then replaces the cached record with the response (which carries the new `actions`).
- `setCover(id, imageUpload, options?)` – uploads the image via `replaceNoteCover` (a multipart route). The returned full note replaces the cached record.
- `fetchPublished(id)` – reads a note through `getNoteById` for the public screen, without writing to the cache.

## Relationships
- `src/modules/notes/views/NoteCreate.vue` and `src/modules/notes/views/NoteEdit.vue` are graph neighbors of the store. `src/modules/notes/components/NoteStatusActions.vue` and `src/modules/notes/composables/use-note-transition.ts` are too, and are the natural users of `transitionNote` and `NoteEvent`.
- `src/modules/notes/tests/store.spec.ts` covers the store directly. The other specs in `src/modules/notes/tests/` (`note-create-view.spec.ts`, `note-edit-view.spec.ts`, `note-published-view.spec.ts`, `note-status-actions.spec.ts`, `note-target-confirm-once.spec.ts`, `note-target-history.spec.ts`, `note-target-links.spec.ts`, `use-note-transition.spec.ts`) are view, component and composable specs related through the dependency graph.
- `src/modules/notes/index.ts` and `src/modules/notes/provided.ts` are module-level neighbors in the same graph. This file doesn't show how they use the store.

## Notes
- **Idempotent create:** a lost connection or `IDEMPOTENCY_IN_FLIGHT` resends the same key, so a lost response never creates two drafts. Any answer, a 5xx included, mints a fresh key.
- **`fetchPublished` is not cached:** a stranger's read and an owner's list are different answers, so it bypasses the signed-in record cache.
- **Cache updates:** `transitionNote` and `setCover` are wrapped in `fetchAny` and write the server response back with `editNoteRecord`. The server's `Note.actions` says which events are currently open.
- **External dependencies:** it imports the query client, idempotency helpers and sort helpers from `@/infrastructure/`, plus `@api` and `@types`.

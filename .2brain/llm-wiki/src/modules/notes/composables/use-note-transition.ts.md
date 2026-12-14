---
source: src/modules/notes/composables/use-note-transition.ts
source_sha256: 4554e889a6046f9676b83401e63f43f20f2d0529c63d414450730bf06cfbb1a9
context_sha256: e20e51d6d5a3fb274a00304f551ddf4cd6ebe96c71872bf2954ee0b96d4dac72
generated_at: 2026-12-14T08:20:07.103674+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/composables/use-note-transition.ts

## Purpose

Provides `useNoteTransition`, a composable that applies a lifecycle ("status") event to the currently routed note. It reports success with a toast and reports failure as a blocking in-place error. When the server answers 409 (a peer already moved the note), it re-reads the note so the UI shows the transitions the server now offers. It is shared by the note detail and edit screens.

## Key elements

- `useNoteTransition(id: () => string | undefined)`: the exported composable. `id` is a getter, read when a move is requested rather than at setup time.
  - Returns `{ changeStatus, busy, error, clearError }`.
- `changeStatus(event: NoteEvent)`: wrapped in `singleFlight`.
  - Returns `undefined` and does nothing if there is no routed id.
  - Otherwise it clears the error, sets `busy`, and calls `store.transitionNote(target, event)`.
  - On success it shows `t('note-target-page.success-status')` through `addMessage`.
  - On failure it calls `report(error)`. If `absentIs(error, 409)`, it also calls `store.fetchNote(target, { forced: true })`.
  - `busy` is always reset in `finally`.
- `busy`: a `ref<NoteEvent>()` holding the event being applied, or `undefined` when idle.
- `error` / `clearError`: the message and clear function from `useBlockingError()`.

## Relationships

- `../store` (`src/modules/notes/store.ts`): supplies `useNoteStore` and the `NoteEvent` type. The composable calls `transitionNote` and `fetchNote` on it.
- `src/modules/notes/views/NoteTarget.vue` and `src/modules/notes/views/NoteEdit.vue`: the two callers (the detail and edit screens), which is the stated reason the composable exists.
- `src/modules/notes/tests/use-note-transition.spec.ts`: the spec for this composable.
- `src/modules/notes/index.ts`: a graph neighbor of this file. The file content shows no direct interaction with it.
- External helpers: `singleFlight`, `absentIs`, and `useBlockingError` from `@/infrastructure/utils/*`; `useNotificationsStore` from `@guebbit/vue-toolkit`; and `useI18n` from `vue-i18n`.

## Notes

- A press made while a move is running is dropped. A second request would only meet a 409 for a move that had succeeded.
- After a 409, the forced re-read bypasses the cache. The next PATCH from an open edit form then goes out unconditional, because the transport drops a stale `If-Match` on a forced read (`src/infrastructure/http/etag.ts`).
- The success toast reuses the `note-target-page.success-status` i18n key, even when the move comes from the edit screen.
- The module header says to delete this composable if the record has no action endpoint that can return 409. See `docs/understand/request-flow-strategies.md#conditional-writes`.

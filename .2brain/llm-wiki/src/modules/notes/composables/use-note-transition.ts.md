---
source: src/modules/notes/composables/use-note-transition.ts
source_sha256: 4554e889a6046f9676b83401e63f43f20f2d0529c63d414450730bf06cfbb1a9
context_sha256: e20e51d6d5a3fb274a00304f551ddf4cd6ebe96c71872bf2954ee0b96d4dac72
generated_at: 2026-12-14T10:51:36.983803+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/composables/use-note-transition.ts

## Purpose
Provides `useNoteTransition`, a composable that applies lifecycle ("status") events to the currently routed note. It exists so the detail and edit screens share one implementation of "ask the server for an event, report the outcome, and re-read the note if a peer got there first (HTTP 409)".

## Key elements
- **`useNoteTransition(id)`**: takes a getter `id: () => string | undefined`, which is read when a move is requested. It returns `{ changeStatus, busy, error, clearError }`.
- **`changeStatus(event)`**: wrapped in `singleFlight`, so a press made while a move is running is dropped, and it also returns `undefined` when there is no routed id. Otherwise it:
  - clears any previous error and sets `busy` to the event;
  - calls `store.transitionNote(target, event)`;
  - on success, shows a toast with the i18n key `note-target-page.success-status`;
  - on failure, calls `report(error)`. If `absentIs(error, 409)` is true, it also re-reads the note with `store.fetchNote(target, { forced: true })`;
  - resets `busy` to `undefined` in `finally`.
- **`busy`**: a `ref<NoteEvent>` holding the event being applied, or `undefined` when idle.
- **`error`, `clearError`**: the message and clear function from `useBlockingError()`, which blocks the screen in place.

## Relationships
- **`src/modules/notes/store.ts`**: uses `useNoteStore` and the `NoteEvent` type. It calls `transitionNote` and `fetchNote` on the store.
- **`src/modules/notes/views/NoteTarget.vue`** and **`src/modules/notes/views/NoteEdit.vue`**: the detail and edit screens, which the module doc names as the two callers.
- **`src/modules/notes/tests/use-note-transition.spec.ts`**: the spec for this composable.
- **`src/modules/notes/index.ts`**: sits in the same module. The file content shows no direct interaction with it.
- Outside the module it uses `useNotificationsStore` from `@guebbit/vue-toolkit`, `useI18n`, and the infrastructure helpers `absentIs`, `singleFlight` and `useBlockingError`.

## Notes
- After a 409, the forced re-read refreshes the record past the cache, so the buttons reflect what the server now offers. The next PATCH from an open edit form goes out unconditional, because the transport drops a stale `If-Match` on a forced read (`src/infrastructure/http/etag.ts`).
- Dropping presses during a move avoids a second request that would only hit a 409 for a move that had worked.
- The success toast reuses the `note-target-page` i18n key, even when called from the edit screen.
- The module doc says to delete this composable if your record has no action door with a 409. See `docs/understand/request-flow-strategies.md#conditional-writes`.

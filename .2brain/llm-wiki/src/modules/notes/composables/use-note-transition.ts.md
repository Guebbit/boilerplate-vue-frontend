---
source: src/modules/notes/composables/use-note-transition.ts
source_sha256: fcc7694f5c74b17e98541a3136c249a76118fcd9461e7ce260a546d2467d2579
context_sha256: e20e51d6d5a3fb274a00304f551ddf4cd6ebe96c71872bf2954ee0b96d4dac72
generated_at: 2026-12-29T05:10:54.802513+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/composables/use-note-transition.ts

## Purpose
A composable that applies a lifecycle event (publish, archive, unarchive) to the currently routed note. It handles success toasts, in-place blocking errors, and recovery from a 409 conflict by re-reading the note. It exists because two screens, the note detail view and the edit view, share this "ask the server for an event, report the result, re-read if someone got there first" flow.

## Key elements
- `useNoteTransition(id)`: the exported composable. `id` is a getter, read when a move is requested. It returns `{ changeStatus, busy, error, clearError }`.
- `changeStatus(event, refusalText?)`: wrapped in `singleFlight`, so a press made while a move runs is dropped. It also returns `undefined` when there is no routed id. Otherwise it:
  - clears the error and sets `busy`
  - calls `store.transitionNote(id, event)`, and toasts `note-target-page.success-status` on success
  - on a non-409 failure, reports the error through `useBlockingError`, using `refusalText` in place of the server's message
  - on a 409, re-reads the note with `store.fetchNote(id, { forced: true })`. If the note is already in the status the event leads to, it counts as success. Otherwise it reports the original error. A failed re-read is swallowed.
- `busy`: a ref holding the event being applied, or `undefined` when idle.
- `error` / `clearError`: the blocking-error message and its reset, from `useBlockingError`. The default message is `note-status-failed.<event>`. It uses the last event asked for, falling back to `publish`.
- `REACHED`: maps each event to the status it leaves the note in (`publish` → `published`, `archive` → `archived`, `unarchive` → `draft`).

## Relationships
- `../store` (`src/modules/notes/store.ts`): supplies `useNoteStore`, `transitionNote` and `fetchNote`, plus the `NoteEvent` type.
- `views/NoteTarget.vue` and `views/NoteEdit.vue`: the two callers. The module header names them as the detail and edit screens.
- `tests/use-note-transition.spec.ts`: the spec for this composable.
- `src/modules/notes/index.ts`: a graph neighbor. The file itself shows no interaction with it.
- Shared infrastructure it uses: `absentIs`, `singleFlight`, `useBlockingError`, `vue-i18n`, and the notifications store from `@guebbit/vue-toolkit`.

## Notes
- The forced re-read bypasses the cache. The doc comment says the next PATCH from an open edit form is then sent without `If-Match`, because the transport drops a stale `If-Match` on a forced read (`infrastructure/http/etag.ts`).
- Treating "already in the requested status" as success covers a press the browser sent twice.
- The `asked` variable is a plain `let` outside any ref. It lets a failure reported after the page is gone still name the event.
- The module comment says to delete this file if the record has no action endpoint that can return a 409. It points to `docs/understand/request-flow-strategies.md#conditional-writes`.

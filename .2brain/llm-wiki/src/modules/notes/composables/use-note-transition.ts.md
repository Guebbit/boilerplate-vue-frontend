---
source: src/modules/notes/composables/use-note-transition.ts
source_sha256: fcc7694f5c74b17e98541a3136c249a76118fcd9461e7ce260a546d2467d2579
context_sha256: e20e51d6d5a3fb274a00304f551ddf4cd6ebe96c71872bf2954ee0b96d4dac72
generated_at: 2026-12-29T06:05:33.870441+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/composables/use-note-transition.ts

## Purpose
A Vue composable that applies a lifecycle event (publish, archive, unarchive) to the currently routed note. It reports success with a toast and handles failures in place. It also handles the 409 case, where someone else already changed the note. The detail and edit screens share it.

## Key elements
- **`useNoteTransition(id)`** is the only export. `id` is a getter, `() => string | undefined`, read when a move is requested. It returns `{ changeStatus, busy, error, clearError }`.
- **`changeStatus(event, refusalText?)`** is wrapped in `singleFlight`.
  - It calls `store.transitionNote(id, event)` and toasts `note-target-page.success-status` on success.
  - It returns `undefined` and does nothing if there is no routed id.
  - A press made while another move is running is dropped.
- **`busy`** is a `ref<NoteEvent>` holding the event being applied, or `undefined` when idle.
- **`error`** and **`clearError`** come from `useBlockingError`. The message is `note-status-failed.<event>`, using the last event asked for and falling back to `publish`.
- **`REACHED`** maps each event to the status it leaves a note in: `publish` → `published`, `archive` → `archived`, `unarchive` → `draft`.

## Relationships
- **`../store` (`store.ts`)** supplies `useNoteStore`, whose `transitionNote` and `fetchNote` are called, and the `NoteEvent` type.
- **`views/NoteTarget.vue`** (the detail screen) and **`views/NoteEdit.vue`** (the edit screen) are the two consumers named in the module doc comment.
- **`tests/use-note-transition.spec.ts`** is the spec for this composable.
- **`index.ts`** is the module entry. The file content doesn't show how it relates to this composable.
- **Infrastructure helpers:** `absentIs` (error check), `singleFlight`, and `useBlockingError`. It also uses `useNotificationsStore` from `@guebbit/vue-toolkit` and `vue-i18n`.

## Notes
- On a 409, the note is re-read with `fetchNote(target, { forced: true })`, bypassing the cache.
  - If the re-read note already has the requested status (`REACHED[event]`), it is treated as success. This covers a press the browser sent twice.
  - Otherwise the original error is reported in place, using `refusalText` if given. A failed re-read is swallowed and the refusal is reported.
- Errors other than 409 are reported straight away.
- The doc comment says the next PATCH from an open edit form goes out without `If-Match`, because the transport drops a stale one on a forced read (`infrastructure/http/etag.ts`).
- The `asked` variable is a plain `let`, not reactive. It exists so a failure reported after the page is gone can still name the event.
- The module doc says to delete this composable if your record has no action door with a 409.

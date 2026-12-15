---
source: src/modules/notes/tests/use-note-transition.spec.ts
source_sha256: 8777fea98a5045a5988b1284742bc7b4e33dec24fda146d71c6279e8f7204720
context_sha256: ff352117a8b4aa22272bff0d0d430fbebac1087a21c7a13a3ecfce992f5ca12c
generated_at: 2026-12-14T10:56:59.570161+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/use-note-transition.spec.ts

## Purpose
Vitest unit spec for the `useNoteTransition` composable, the status-change entry point used by the note detail and edit screens. It checks that a successful move leaves no error, that refusals are shown in place, that a 409 triggers a forced re-read of the note, and that concurrent presses are guarded by a `busy` flag.

## Key elements
- **`Host`**: a minimal component whose `setup()` calls `useNoteTransition(routedId)` and stores the result in `hosted.current`. This gives the composable a real component context.
- **`mountHost()`**: mounts `Host` with the `i18n` plugin and returns the composable's API (`changeStatus`, `error`, `busy`).
- **`routed` / `routedId`**: the id the host routes to (default `'ex-1'`). Setting `routed` to `undefined` simulates no routed note.
- **`MOVED`**: an `aNote({ status: 'published' })` fixture that the mocked store returns.
- **`held()`**: spies on `store.transitionNote` with a promise the test settles manually through `settle.resolve` / `settle.reject`. It returns `{ store, move, settle }`.
- **`beforeEach`**: resets `routed`, installs a fresh Pinia, and awaits `loadLocale('en')`.

Test cases:
- A successful `changeStatus('publish')` calls `transitionNote('ex-1', 'publish')` and leaves `error` falsy.
- A 409 problem sets `error` and calls `fetchNote('ex-1', { forced: true })` exactly once.
- A 500 problem sets `error` and does not call `fetchNote`.
- Under "a press while a move runs":
  - A second press returns `undefined`, only one move is sent, and `busy` equals the first action (`'publish'`).
  - A press after the first move settles goes out normally.
  - After a 409, `busy` stays set until the re-read finishes, then clears.
  - After a 500, `busy` clears.
  - With no routed note, `changeStatus` returns `undefined`, `busy` stays `undefined`, and nothing is sent. It works once a note is routed.

## Relationships
- Tests `useNoteTransition` from `src/modules/notes/composables/use-note-transition.ts`.
- Spies on `useNoteStore` actions `transitionNote` and `fetchNote` in `src/modules/notes/store.ts`, replacing them with mocks and never hitting a real backend.
- Uses `aNote` from `tests/support/unit/fixtures-notes.ts` and `aProblem` from `tests/support/unit/fixtures.ts` to build the note and the HTTP problem errors (409, 500).
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` at module load, before the tests run.
- Uses `i18n` and `loadLocale` from `@/i18n`.

## Notes
- The tests return promises instead of using `async/await`, and wrap `changeStatus` results in `Promise.resolve(...)` or optional chaining, because `changeStatus` can return `undefined` (when busy or when no note is routed).
- The "free again after a 409" test uses a `setTimeout`-delayed `fetchNote` mock to show that `busy` holds during the re-read.
- The module doc comment describes the success path as toasting, but this spec doesn't assert on toasts.

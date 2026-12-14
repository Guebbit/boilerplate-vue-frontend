---
source: src/modules/notes/tests/use-note-transition.spec.ts
source_sha256: 8777fea98a5045a5988b1284742bc7b4e33dec24fda146d71c6279e8f7204720
context_sha256: ff352117a8b4aa22272bff0d0d430fbebac1087a21c7a13a3ecfce992f5ca12c
generated_at: 2026-12-14T08:25:02.453930+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/use-note-transition.spec.ts

## Purpose
Vitest spec for the `useNoteTransition` composable, the status-change entry point used by the note detail and edit screens. It verifies that a success clears errors, that refusals show in place, that a 409 triggers a forced re-read of the note, and that overlapping presses are guarded by a `busy` state.

## Key elements
- **`Host`**: a minimal component that calls `useNoteTransition(routedId)` inside `setup()` and stores the result in `hosted.current`.
- **`mountHost()`**: mounts `Host` with the `i18n` plugin and returns the composable's return value (`changeStatus`, `error`, `busy`).
- **`routed` / `routedId`**: a mutable id (default `'ex-1'`) that the host routes to. Setting it to `undefined` simulates no routed note.
- **`MOVED`**: an `aNote({ status: 'published' })` that the mocked store resolves with.
- **`held()`**: spies on `store.transitionNote` with a promise that the test settles manually through `settle.resolve` / `settle.reject`. It returns `{ store, move, settle }`.
- **`beforeEach`**: resets `routed`, installs a fresh Pinia, and loads the `en` locale.

Test cases:
- Success: calls `transitionNote('ex-1', 'publish')` and leaves `error` falsy.
- 409: sets `error` and calls `fetchNote('ex-1', { forced: true })` exactly once.
- Other refusals (500): set `error` and do not re-read.
- Overlapping presses ("a press while a move runs"):
  - A second `changeStatus` while one is in flight returns `undefined`, sends only one request, and `busy` holds the first action (`'publish'`).
  - A press after the answer goes out normally.
  - After a 409, `busy` stays set while the re-read runs and clears only once it ends.
  - After a 500, `busy` clears.
  - With no routed note, `changeStatus` returns `undefined`, `busy` stays unset, and nothing is sent. The same composable works once a note is routed.

## Relationships
- Tests `useNoteTransition` from `src/modules/notes/composables/use-note-transition.ts`.
- Spies on `useNoteStore` from `src/modules/notes/store.ts`, mocking `transitionNote` and `fetchNote`.
- Uses `aNote` from `tests/support/unit/fixtures-notes.ts` and `aProblem` from `tests/support/unit/fixtures.ts` to build notes and error responses.
- Calls `wireModulesIntoCore()` from `tests/support/unit/wire-modules.ts` at module load, before the tests run.
- Uses `i18n` and `loadLocale` from `@/i18n`.

## Notes
- Tests return promises instead of using `async/await`. `changeStatus` may return `undefined` (a blocked press), so the tests guard with `expect(first).toBeDefined()` and `first?.then(...)`.
- The 409 busy test checks `busy` inside the mocked `fetchNote` (via `setTimeout`) to show that `busy` spans the re-read.
- Success toasts are described in the module doc comment, but no test here asserts on them.

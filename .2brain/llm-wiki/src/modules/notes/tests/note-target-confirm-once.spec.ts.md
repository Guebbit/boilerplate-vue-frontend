---
source: src/modules/notes/tests/note-target-confirm-once.spec.ts
source_sha256: 13d67db46b87dfe53f61b52addc8ba3ad4908d9cdef6e4510a4dacdc1e82ebfd
context_sha256: 9a60ff42f533dbb7542f63608c7f8229fc470208a477f751f6dfe63d4a87c96e
generated_at: 2026-12-14T10:55:16.379475+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-target-confirm-once.spec.ts

## Purpose
A Vitest regression test for `NoteTarget`'s delete button. It checks that pressing delete twice before the first confirmation resolves asks for confirmation only once and deletes the note only once.

## Key elements
- `wireModulesIntoCore()`: called at import time to wire the enabled modules into the core before anything is mounted.
- `router`: a memory-history router. Its routes are `/:locale` with a `RouterView` component and children from `collectModuleRoutes(enabledModules)`, so the page's links resolve against the real route tree.
- `NOTE`: a fixture `Note` with id `ex-1`, status `draft`, and `actions.delete: true` (so the viewer may delete it).
- `beforeEach`: sets a fresh Pinia, loads the `en` locale, then navigates to `/en/notes/ex-1` and waits for the router to be ready.
- Test `deletes once`:
  - Seeds the store with `addNoteRecord` and sets `selectedNoteId`.
  - Stubs `watchNote` to return a no-op function.
  - Spies on `deleteNote`, which resolves to `undefined`.
  - Spies on the dialog store's `confirm`, which resolves to `true`.
  - Mounts `NoteTarget` with the router, Vuetify and i18n plugins.
  - Fires two `click` events on `[data-test=note-delete]` in parallel.
  - Asserts that `confirm` and `deleteNote` were each called exactly once.

## Relationships
- `src/modules/notes/views/NoteTarget.vue`: the component under test. The test depends on its `data-test="note-delete"` hook and its use of the store's `deleteNote`, `watchNote` and the dialog `confirm`.
- `src/modules/notes/store.ts`: `useNoteStore` supplies `addNoteRecord`, `selectedNoteId`, `watchNote` and `deleteNote`. The last two are mocked.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which sets up module wiring for the test.
- The test also imports `useDialogStore`, `i18n` and `loadLocale`, `vuetify`, `collectModuleRoutes` and `enabledModules` from the `@/` aliases.

## Notes
- Both clicks are triggered together without awaiting between them. This simulates a second press before the first confirmation answer arrives.
- Because `confirm` and `deleteNote` are mocked, the test covers only the component's guard against repeated presses. It does not cover real dialog or deletion behavior.

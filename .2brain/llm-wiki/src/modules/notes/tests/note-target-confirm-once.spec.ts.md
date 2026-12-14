---
source: src/modules/notes/tests/note-target-confirm-once.spec.ts
source_sha256: 13d67db46b87dfe53f61b52addc8ba3ad4908d9cdef6e4510a4dacdc1e82ebfd
context_sha256: 9a60ff42f533dbb7542f63608c7f8229fc470208a477f751f6dfe63d4a87c96e
generated_at: 2026-12-14T08:23:30.313602+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-target-confirm-once.spec.ts

## Purpose
A Vitest regression spec for the `NoteTarget` view's delete button. It checks that pressing delete twice before the first confirmation resolves asks for confirmation only once and deletes only once.

## Key elements
- `wireModulesIntoCore()`: called at module load, before the router is built. It wires the enabled modules into the core.
- `router`: a memory-history router with the real route tree (`/:locale` plus `collectModuleRoutes(enabledModules)` as children), so links on the page resolve.
- `NOTE`: a fixture `Note` (`ex-1`, status `draft`) whose `actions` flags set `update` and `delete` to `true` and the rest to `false`, so the viewer may delete it.
- `beforeEach`: creates a fresh Pinia, loads the `en` locale, then navigates to `/en/notes/ex-1` and waits for the router to be ready.
- Test `deletes once`:
  - Seeds the note store with `addNoteRecord` and sets `selectedNoteId`.
  - Stubs `watchNote` to return a no-op, `deleteNote` to resolve, and the dialog store's `confirm` to resolve `true`.
  - Mounts `NoteTarget` with the router, Vuetify and i18n plugins.
  - Fires two `click` triggers on `[data-test=note-delete]` inside one `Promise.all`.
  - Asserts that both `confirm` and `deleteNote` were called exactly once.

## Relationships
- `src/modules/notes/views/NoteTarget.vue`: the component under test. The spec relies on its `note-delete` `data-test` button and its `id` prop.
- `src/modules/notes/store.ts`: supplies `useNoteStore`. The spec spies on its `watchNote` and `deleteNote` and seeds it via `addNoteRecord` and `selectedNoteId`.
- `tests/support/unit/wire-modules.ts`: supplies `wireModulesIntoCore`, the shared test setup that connects modules to the core.
- The spec also imports `useDialogStore` (whose `confirm` is spied on), `i18n`, `loadLocale`, `vuetify`, `collectModuleRoutes` and `enabledModules` from core and UI modules.

## Notes
- Both clicks are fired before any promise resolves, so the test relies on the component guarding against re-entry while the first confirm is pending. The test does not show how the guard is implemented.
- Only the store and dialog calls are mocked. The component, router, i18n and Vuetify are real.

---
source: src/modules/notes/tests/note-edit-view.spec.ts
source_sha256: 4992af6c6a981f43f12d6c00532cd0673f757f905240ff73282ac72a755292a9
context_sha256: e4cc5fac767575f411657e891d2baa5928612101619865d91b60f9c36172a554
generated_at: 2026-12-14T10:54:37.755875+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-edit-view.spec.ts

## Purpose
Vitest spec for the `NoteEdit` page. It mounts the real view against a real memory-history router, with the real i18n and Vuetify plugins. The note store's network-facing actions are spied on. It covers prefilling from the cached record, merge-style saves, the cover upload, error handling, and server-driven permissions.

## Key elements
- `router`: a memory-history router. It nests `collectModuleRoutes(enabledModules)` under `/:locale`.
- `NOTE`: the fixture `Note` (`ex-1`, draft, `update: true`) that every case loads and edits.
- `mountPage(record = NOTE)`: seeds the store with `addNoteRecord`, sets `selectedNoteId`, and mocks `watchNote`, `updateNote`, `setCover` and `fetchNote`. It mounts `NoteEdit` with a stubbed `LayoutDefault`, and returns `{ wrapper, update, cover, fetch }`.
- `beforeEach`: creates a fresh Pinia, clears `document.body`, loads the `en` locale, and navigates to `/en/notes/ex-1/edit`.
- Test cases in `describe('NoteEdit')`:
  - The title and body inputs are prefilled from the cache.
  - Changing the title sends only `{ title: 'Renamed' }` to `updateNote`. The payload is checked against `schemas.UpdateNoteByIdBody` via `contractRequest`.
  - No cover request is sent when no image was picked.
  - An emptied title shows a validation message and sends nothing.
  - A 500 from the API shows `note-edit-form-error`.
  - There is no status field.
  - Only the moves listed in `actions` are rendered (`note-move-*`).
  - A 412 shows a "Someone else changed this" message. Clicking `note-reload-latest` calls `fetchNote(id, { forced: true })`.
  - With `update: false`, the `note-read-only` notice appears and the `fieldset` is disabled.

## Relationships
- `src/modules/notes/views/NoteEdit.vue`: the component under test.
- `src/modules/notes/store.ts`: `useNoteStore` supplies the cache (`addNoteRecord`, `selectedNoteId`). Its `watchNote`, `updateNote`, `setCover` and `fetchNote` are spied on.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs at import time, before the router is built.
- `tests/support/unit/orval-fixture-schema.ts`: `contractRequest` validates the update payload against the generated `@api/schemas`.
- `tests/support/unit/fixtures.ts`: `aProblem(status, errors)` builds the rejected API errors for the 500 and 412 cases.
- Also uses the app's `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- Tests use promise chains (`flushPromises().then(...)`) rather than `async/await`.
- The cover-upload case only asserts that `setCover` is not called when no image is picked. The header comment says a cover goes up as a separate request after the JSON save, but no case here exercises that path.
- The wrapper is attached to `document.body`, which is cleared in `beforeEach`.

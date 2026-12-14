---
source: src/modules/notes/tests/note-edit-view.spec.ts
source_sha256: 4992af6c6a981f43f12d6c00532cd0673f757f905240ff73282ac72a755292a9
context_sha256: e4cc5fac767575f411657e891d2baa5928612101619865d91b60f9c36172a554
generated_at: 2026-12-14T08:22:49.757069+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-edit-view.spec.ts

## Purpose
Vitest spec for the `NoteEdit` page. It mounts the real view against a real memory-history router, with the real Vuetify and i18n plugins. Only the notes store's network-facing actions are spied. It covers prefilling from the cached record, minimal-diff saves, cover upload, validation, API refusals, and server-driven permissions.

## Key elements
- `router`: a memory-history router with a `/:locale` parent route. Its children come from `collectModuleRoutes(enabledModules)`.
- `NOTE`: the fixture `Note` (`ex-1`, draft, `update: true`) used by every case.
- `mountPage(record?)`:
  - Seeds the store cache with `addNoteRecord` and sets `selectedNoteId`.
  - Spies `watchNote` (returns a no-op), `updateNote`, `setCover` and `fetchNote`.
  - Mounts `NoteEdit` with `id: 'ex-1'`, attached to `document.body`, with `LayoutDefault` stubbed to a plain slot wrapper.
  - Returns `{ wrapper, update, cover, fetch }`.
- `beforeEach`: creates a fresh Pinia, clears the body, loads the `en` locale, then pushes `/en/notes/ex-1/edit` and waits for the router.
- Test cases:
  - Form opens filled from the cached title and body.
  - Saving after a title change calls `updateNote(id, body)` once. The body, checked through `contractRequest(schemas.UpdateNoteByIdBody, ...)`, equals `{ title: 'Renamed' }`.
  - No `setCover` call when no image was picked.
  - An emptied title shows a validation message and sends nothing.
  - A 500 problem shows `note-edit-form-error`.
  - There is no `note-status` field.
  - Only the `note-move-*` buttons for actions the server listed are rendered.
  - A 412 shows "Someone else changed this". Clicking `note-reload-latest` calls `fetchNote(id, { forced: true })`.
  - `update: false` shows `note-read-only` and a disabled `fieldset`.

## Relationships
- `src/modules/notes/views/NoteEdit.vue`: the component under test.
- `src/modules/notes/store.ts` (`useNoteStore`): its actions are spied. `addNoteRecord` and `selectedNoteId` are used to seed the cache.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time so the module registry is wired before routes are collected.
- `tests/support/unit/orval-fixture-schema.ts`: `contractRequest` validates and normalizes the request payload against the generated `@api/schemas` schema.
- `tests/support/unit/fixtures.ts`: `aProblem(status, errors)` builds the rejected API problems for the 500 and 412 cases.

## Notes
- The cover-upload behavior is described in the module doc, but the file only tests the negative case: no `setCover` call when no image is picked.
- The `setCover` and `fetchNote` spies are set up for every case, but each test reads only the ones it needs.
- Tests chain promises (`flushPromises().then(...)`) and return them instead of using `async/await`.

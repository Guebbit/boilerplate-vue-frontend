---
source: src/modules/notes/tests/note-create-view.spec.ts
source_sha256: 2e33ef20ab335088aee13daf404e925d63be2f9d497114a37a2ffd2b200de691
context_sha256: e8be99a265538db17599b2313eef1de53addda92e95a0e02463473632224d3e0
generated_at: 2026-12-14T08:22:35.657512+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-create-view.spec.ts

## Purpose
Vitest component suite for the `NoteCreate` page. It mounts the real view against a real memory-history router and checks client-side validation, the exact payload sent, the redirect after success, and how server refusals are shown. The store's `createNote` is spied at the store level; the HTTP layer beneath it is covered by a separate suite.

## Key elements
- `router`: a memory-history router whose `/:locale` route nests `collectModuleRoutes(enabledModules)`, so the post-create redirect is a real navigation.
- `CREATED`: a `Note` fixture typed against the generated `@types` contract, so contract changes break compilation here.
- `mountPage()`: spies `useNoteStore().createNote` and then mounts `NoteCreate` with the router, Vuetify and i18n plugins. It stubs `LayoutDefault` with a plain slot wrapper and returns `{ wrapper, create }`.
- `fillAndSubmit(wrapper, title)`: types the title and the body `A body`, submits the form, then runs `flushPromises`.
- `beforeEach`: sets a fresh Pinia, clears `document.body`, loads the `en` locale, and navigates to `/en/notes/create`.
- Test cases:
  - The title and body inputs carry `required`, and the page shows a `* required` note.
  - An empty title is refused: `createNote` is not called and the title field shows a message.
  - A valid submit calls `createNote({ title, body })` and ends up at `/en/notes/ex-1`.
  - A 422 problem naming the `body` field puts its message on the body field and stays on the create page.
  - A 500 problem shows `note-create-error` and stays on the create page.

## Relationships
- `src/modules/notes/views/NoteCreate.vue`: the component under test, found through `data-test` hooks (`note-title`, `note-body`, `required-note`, `note-create-error`).
- `src/modules/notes/store.ts`: supplies `useNoteStore`, whose `createNote` is spied and mocked to resolve or reject.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` runs at import time, before the router is built, to register the modules with the core.
- `tests/support/unit/fixtures.ts`: `aProblem(status, errors)` builds the rejection values for the server-error cases.
- Also uses `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- The spy must be created before `mount`, because the view destructures the store action at setup time.
- Success is asserted with `vi.waitFor`, polling until the route ends with `/ex-1`, since the navigation is asynchronous.
- Tests are written as returned promise chains rather than `async`/`await`.

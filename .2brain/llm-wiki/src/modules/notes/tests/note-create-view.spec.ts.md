---
source: src/modules/notes/tests/note-create-view.spec.ts
source_sha256: 2e33ef20ab335088aee13daf404e925d63be2f9d497114a37a2ffd2b200de691
context_sha256: e8be99a265538db17599b2313eef1de53addda92e95a0e02463473632224d3e0
generated_at: 2026-12-14T10:54:23.600710+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-create-view.spec.ts

## Purpose
Vitest component spec for the `NoteCreate` page. It mounts the real view against a real memory-history router, Vuetify, and i18n, and checks client-side validation, the exact payload sent, the post-success redirect, and how server refusals are shown. The store's `createNote` is spied on; the HTTP layer beneath it is covered by a separate suite.

## Key elements
- `wireModulesIntoCore()`: called once at import time to register the modules into the core.
- `router`: a memory-history router with a `/:locale` parent (`RouterView`) whose children come from `collectModuleRoutes(enabledModules)`, so the redirect after create is a real navigation.
- `CREATED`: a `Note` fixture typed against the generated `@types` contract. It is the resolved value of a successful create.
- `mountPage()`: spies `useNoteStore().createNote` before mounting, because the view destructures it at setup. It mounts `NoteCreate` attached to `document.body` with the router, Vuetify and i18n plugins and a stubbed `LayoutDefault`. It returns `{ wrapper, create }`.
- `fillAndSubmit(wrapper, title)`: sets the title, sets the body to `A body`, submits the form, then `flushPromises`.
- `beforeEach`: fresh Pinia, empties `document.body`, loads the `en` locale, and navigates to `/en/notes/create`.
- Test cases in `describe('NoteCreate')`:
  - The title and body inputs carry `required`, and `[data-test=required-note]` reads `* required`.
  - An empty title shows a message on the title field and `createNote` is never called.
  - A valid submit calls `createNote` with `{ title, body }`, then the route becomes `/en/notes/ex-1`.
  - A 422 problem with `field: 'body'` shows its message on the body field and the route stays on the create page.
  - A 500 problem shows `[data-test=note-create-error]` and the route stays on the create page.

## Relationships
- `src/modules/notes/views/NoteCreate.vue`: the component under test, driven through its `data-test` hooks.
- `src/modules/notes/store.ts`: supplies `useNoteStore`; `createNote` is spied on and mocked to resolve or reject.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which sets up module registration before the router is built.
- `tests/support/unit/fixtures.ts`: provides `aProblem(status, errors)`, which builds the rejected API problem values.
- Also uses the app's `i18n`/`loadLocale`, the `vuetify` instance, and `collectModuleRoutes` and `enabledModules` from the kernel registry and modules index.

## Notes
- The spy must be installed before `mount`, because the view destructures the store action at setup.
- The success test polls with `vi.waitFor` until the route ends in `/ex-1`, because the redirect is asynchronous.
- The router is a single module-level instance shared across tests. `beforeEach` re-pushes `/en/notes/create` to reset it.

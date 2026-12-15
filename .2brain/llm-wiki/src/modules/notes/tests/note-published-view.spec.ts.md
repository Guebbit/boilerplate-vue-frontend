---
source: src/modules/notes/tests/note-published-view.spec.ts
source_sha256: db5b104236843cbd365940d1d40dd3fb1a7daa32bee3072e0e74d5cfb12732d3
context_sha256: 40ea403c09340cfb6f5fedb6a73fd18bf01cb3ebf12e6965b3c350dcc1dc01db
generated_at: 2026-12-14T10:54:52.775961+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-published-view.spec.ts

## Purpose
Vitest spec for the `NotePublished` view, the public page that reads a published note through the store's public call and holds the result locally. It checks rendering, the loading state, the redirect to the shell's Error page on a 404 (which is also what a draft or archived note answers), and that stale reads for a previous id or an unmounted page are ignored.

## Key elements
- **`router`**: a memory-history router with a `/:locale` parent. Its children are the real module routes (`collectModuleRoutes(enabledModules)`) plus a stub `Error` route (`error/:status/:message?`), so the redirect has a target.
- **`PUBLISHED`**: the `Note` fixture (`ex-1`, status `published`, all `actions` false) used by every case.
- **`mountPage(answer)`**: spies on `useNoteStore().fetchPublished` with the supplied implementation before mounting, because the view reads as soon as it is set up. It mounts `NotePublished` with `id: 'ex-1'`, the router, vuetify and i18n plugins, and a `LayoutDefault` stub. It returns `{ wrapper, fetchPublished }`.
- **`beforeEach`**: creates a fresh Pinia, clears `document.body`, loads the `en` locale, then pushes `/en/notes/published/ex-1` and waits for the router.
- **Top-level cases**:
  - Renders the note body and "Published on <formatDateTime(publishedAt)>", does not show "Published by", and calls `fetchPublished('ex-1')`.
  - A rejected 404 redirects to the `Error` route.
  - Nothing of the note (`[data-test=note-published-body]`) renders while the read is pending.
- **`a read that lands after the page moved on`**:
  - `SECOND` is a second note (`ex-2`).
  - `mountHeld()` holds per-id promises created with `Promise.withResolvers`.
  - The cases cover a late `ex-1` result after `setProps({ id: 'ex-2' })`, a late 404 for the old id, and a 404 landing after `unmount()`. Only the first renders the second note's body; the other two assert the route is not `Error`.

## Relationships
- `src/modules/notes/store.ts`: `useNoteStore().fetchPublished` is the method being mocked.
- `src/modules/notes/views/NotePublished.vue`: the component under test.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time so module registrations are in place before the router is built.
- `tests/support/unit/fixtures.ts`: `aProblem(404, [...])` builds the API problem envelope attached to the rejected `Error`.
- Also depends on the app's `i18n`, `vuetify`, `collectModuleRoutes`, `enabledModules` and `formatDateTime`.

## Notes
- Rejections are `Error` objects with the problem envelope merged in via `Object.assign`. This satisfies the lint rule on rejection reasons, and the page still reads `status`.
- In `mountHeld`, `mountPage` first installs a spy on `fetchPublished`, then a second `vi.spyOn` overrides it to answer by id. This lets one test control both reads.
- The redirect test polls with `vi.waitFor` rather than `flushPromises`.
- The file uses `.then` chains rather than async/await throughout.

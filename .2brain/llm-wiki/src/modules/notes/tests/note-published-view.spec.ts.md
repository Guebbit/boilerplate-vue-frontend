---
source: src/modules/notes/tests/note-published-view.spec.ts
source_sha256: db5b104236843cbd365940d1d40dd3fb1a7daa32bee3072e0e74d5cfb12732d3
context_sha256: 40ea403c09340cfb6f5fedb6a73fd18bf01cb3ebf12e6965b3c350dcc1dc01db
generated_at: 2026-12-14T08:23:05.857095+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/note-published-view.spec.ts

## Purpose
Vitest spec for the `NotePublished` view, the public page for a published note. It checks that the page reads through the store's public call (`fetchPublished`) and holds the result locally. A 404 (which is also what a draft or archived note answers) redirects the visitor to the shell's `Error` route. It also checks that stale or late responses are ignored.

## Key elements
- **`router`**: a memory-history router with a `/:locale` parent. Its children are the real module routes (`collectModuleRoutes(enabledModules)`) plus a stub `Error` route (`error/:status/:message?`), so the redirect has a destination.
- **`PUBLISHED`**: the fixture `Note` (`ex-1`, status `published`, all `actions` false) that most cases read.
- **`mountPage(answer)`**: spies on `useNoteStore().fetchPublished` with the supplied implementation *before* mounting, because the view reads as soon as it is set up. It mounts `NotePublished` with `id: 'ex-1'` and the router, Vuetify and i18n plugins. `LayoutDefault` is stubbed with a plain slot wrapper. Returns `{ wrapper, fetchPublished }`.
- **`beforeEach`**: sets a fresh Pinia, clears `document.body`, loads the `en` locale, then navigates to `/en/notes/published/ex-1` and waits for the router.
- **Test cases:**
  - Renders the body in `[data-test=note-published-body]`, calls `fetchPublished('ex-1')`, shows "Published on <formatDateTime(publishedAt)>", and does not show "Published by".
  - On a rejection carrying `aProblem(404, ...)`, the router lands on the `Error` route.
  - While the read is pending, the body element is absent.
  - Nested `describe('a read that lands after the page moved on')`, built on `mountHeld()`, which holds one deferred promise per id (`ex-1`, `ex-2`) via `Promise.withResolvers`. It covers three cases:
    - After the `id` prop changes to `ex-2`, a late `ex-1` result does not overwrite the `ex-2` content.
    - A late 404 for the old id does not navigate to `Error`.
    - A 404 arriving after `unmount()` does not navigate to `Error`.

## Relationships
- **`src/modules/notes/views/NotePublished.vue`**: the component under test. The spec relies on its `id` prop, the `note-published-body` test hook, and the "Published on" text.
- **`src/modules/notes/store.ts`**: `useNoteStore().fetchPublished` is spied on and mocked. The store's real network behaviour is never exercised here.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time to wire the modules into the core before the routes are collected.
- **`tests/support/unit/fixtures.ts`**: `aProblem(status, errors)` builds the API-problem envelope attached to the rejected `Error`.
- It also uses the app's `i18n`/`loadLocale`, `vuetify`, `collectModuleRoutes`, `enabledModules` and `formatDateTime`.

## Notes
- Rejections are `Error` objects with the problem envelope merged in via `Object.assign`, to satisfy a lint rule on rejection reasons. The page reads only `status`.
- In `mountHeld`, `mountPage` installs a first spy, and `mountHeld` then re-spies `fetchPublished` to answer per id. The first spy only serves the initial `ex-1` call.
- The suite is written with `.then()` promise chains rather than `async`/`await`.
- The redirect test uses `vi.waitFor` to poll for the route change. The "does not open Error" cases use `flushPromises` and assert the route is not `Error`.

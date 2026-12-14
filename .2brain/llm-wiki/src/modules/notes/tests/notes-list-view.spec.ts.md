---
source: src/modules/notes/tests/notes-list-view.spec.ts
source_sha256: 4e2155e1adef3038f68d8a6b2ae8488748fad493629fb08b75fa191a38fc5646
context_sha256: ef69f28657fdb0fd1fc079cedd67a33e08267f040c08f71219ce9e4b2a824a02
generated_at: 2026-12-14T08:23:55.363645+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/notes-list-view.spec.ts

## Purpose
Integration-style Vitest spec for the `NotesList` page's server-side sorting and load-failure display. Only the `listNotes` client call is mocked, so the real Pinia store, search logic and page run together, and assertions are made on the request that actually goes out.

## Key elements
- **`vi.mock('@api', ...)`**: keeps the real `@api` exports but replaces `listNotes` with `vi.fn()`.
- **`router`**: a memory-history router with a `/:locale` route whose children come from `collectModuleRoutes(enabledModules)`. It uses the real app routes, scoped to the enabled modules.
- **`mountList()`**: mounts `NotesList` with the router, Vuetify and i18n plugins, then awaits `flushPromises()` so the first search completes.
- **`beforeEach`**:
  - Clears local and session storage.
  - Installs a fresh Pinia and clears mocks.
  - Defaults `listNotes` to an empty, schema-valid response (page 1, pageSize 10, 0 items).
  - Loads the `en` locale and navigates to `/en/notes`.
- **Tests, "sorting on the server"**:
  - Clicking the "Title" header calls `listNotes` with `sort: ['title']` and `page: 1`. The Title header carries `v-data-table__th--sortable`, and "Owner" does not.
  - No `sort` is sent on the initial request.
- **Test, "a failed load"**: when `listNotes` rejects, the table shows "Couldn't load this list. Try again." and does not show "No data available".

## Relationships
- **`src/modules/notes/views/NotesList.vue`**: the component under test, mounted directly.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time, before the mock and router are set up.
- **`tests/support/unit/orval-fixture-schema.ts`**: `contractResponse(...)` builds the mocked response from a contract schema.
- **`tests/support/stub.ts`**: `asStub` casts that response to the return type of `listNotes`.
- Also uses `@api`, `@api/schemas`, `@/i18n`, `@/ui/vuetify`, `@/kernel/registry` and `@/modules`.

## Notes
- Sortability is asserted through Vuetify's `v-data-table__th--sortable` CSS class on `th` cells, found by header text, so the tests depend on the English labels and on Vuetify's class naming.
- Columns not named in the contract's `NoteSort` are expected to stay inert (the "Owner" column is the example tested).

---
source: src/modules/notes/tests/notes-list-view.spec.ts
source_sha256: 4e2155e1adef3038f68d8a6b2ae8488748fad493629fb08b75fa191a38fc5646
context_sha256: ef69f28657fdb0fd1fc079cedd67a33e08267f040c08f71219ce9e4b2a824a02
generated_at: 2026-12-14T10:55:47.240800+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/notes/tests/notes-list-view.spec.ts

## Purpose
Integration-style Vitest spec for the `NotesList` page's server-side sorting and load-failure display. Only the `listNotes` client call is mocked, so the real Pinia store, search logic and page run together and assertions are made on the request that actually goes out.

## Key elements
- **`vi.mock('@api', ...)`**: keeps the real `@api` exports and replaces only `listNotes` with `vi.fn()`.
- **`router`**: a memory-history router with a `/:locale` route (`RouterView`) whose children come from `collectModuleRoutes(enabledModules)`, i.e. the real module routes.
- **`mountList()`**: mounts `NotesList` with the router, Vuetify and i18n plugins, then `flushPromises()` so the first search completes.
- **`beforeEach`**:
  - clears `localStorage` and `sessionStorage`;
  - installs a fresh Pinia and clears mocks;
  - makes `listNotes` resolve an empty page, built with `contractResponse(schemas.ListNotesResponse, ...)` and cast with `asStub`;
  - loads the `en` locale and navigates to `/en/notes`.
- **Sorting tests**:
  - Clicking the "Title" header sends `sort: ['title']` and `page: 1` in the last `listNotes` call. The Title header has the `v-data-table__th--sortable` class and the "Owner" header does not.
  - The first call on mount has no `sort`.
- **Failed load test**: when `listNotes` rejects, the table text shows "Couldn't load this list. Try again." and does not show "No data available".

## Relationships
- **`src/modules/notes/views/NotesList.vue`**: the component under test, mounted directly.
- **`tests/support/unit/wire-modules.ts`**: `wireModulesIntoCore()` is called at import time, before the mock and router are set up.
- **`tests/support/stub.ts`**: `asStub` casts the fixture to the `listNotes` return type.
- **`tests/support/unit/orval-fixture-schema.ts`**: `contractResponse` builds the mocked response from the generated `ListNotesResponse` schema.
- Also depends on `@/i18n`, `@/ui/vuetify`, `@/kernel/registry`, `@/modules` and `@api/schemas`.

## Notes
- Sortable columns are determined by the contract's `NoteSort`; per the module doc, unnamed columns such as Owner stay inert.
- Assertions rely on English strings and Vuetify class names, so locale or Vuetify changes can break them.

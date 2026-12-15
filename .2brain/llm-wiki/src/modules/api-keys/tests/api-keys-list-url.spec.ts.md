---
source: src/modules/api-keys/tests/api-keys-list-url.spec.ts
source_sha256: f4f4b0a0e55d7f59063700e0820f0b8ac010ae3ab22717af8151f0d0f68fd241
context_sha256: 408e67ae04b1ecf73b6558c41e93aa4dae247b2498cc3e451daed18df9729047
generated_at: 2026-12-14T10:39:45.013513+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/api-keys-list-url.spec.ts

## Purpose
Vitest spec verifying that the API keys (credentials) list keeps its page, page size, and sort in the URL. A link naming these values opens the list in that state, and the very first `listApiKeys` request already carries them. A header click also writes the sort back to the URL.

## Key elements
- **`wireModulesIntoCore()`**: called at import time, before the mocks and router are set up, to wire the modules into the core.
- **`vi.mock('@api', ...)`**: keeps the real `@api` exports but replaces `listApiKeys` with a `vi.fn` that resolves an empty page (`items: []`, `meta.totalItems: 0`, `maxExpiresAt: undefined`).
- **`router`**: a memory-history router with a `/:locale` parent (`RouterView`) whose children come from `collectModuleRoutes(enabledModules)`. It is the real route tree, so the list's links resolve.
- **`beforeEach`**: clears mocks, sets a fresh Pinia, and loads the `en` locale.
- **Tests** (`describe('ApiKeysList URL state')`):
  - `/en/api-keys?page=2&pageSize=20` leads to `listApiKeys` being called with `{ page: 2, pageSize: 20 }`.
  - `?sort=-expiresAt` leads to a call containing `sort: ['-expiresAt']`.
  - Starting from `?page=2`, clicking the "Expires" `th` makes the last call contain `sort: ['expiresAt']` and `page: 1`. The test then waits until `router.currentRoute.value.query.sort` is `'expiresAt'`.

## Relationships
- **`src/modules/api-keys/views/ApiKeysList.vue`**: the component under test. It is mounted with the router, Vuetify, and i18n plugins.
- **`tests/support/unit/wire-modules.ts`**: supplies `wireModulesIntoCore`, which the spec calls before anything else runs.
- It also depends on `@api` (mocked `listApiKeys`), `@/kernel/registry` (`collectModuleRoutes`), `@/modules` (`enabledModules`), `@/i18n`, and `@/ui/vuetify`.

## Notes
- The tests use promise chains and return them rather than using `async`/`await`.
- The header-click test finds the column by locating a `th` whose text includes `"Expires"`, so it depends on the English locale label.
- The router is module-level and shared across tests, and the spec does not reset it. Each test navigates with `router.push` before mounting.

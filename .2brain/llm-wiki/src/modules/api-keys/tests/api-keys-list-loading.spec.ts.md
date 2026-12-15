---
source: src/modules/api-keys/tests/api-keys-list-loading.spec.ts
source_sha256: f62c6a91e2a85f20e093cdefd3c28a4f45dbc70454fd9fb506d19d21713862ad
context_sha256: 408e67ae04b1ecf73b6558c41e93aa4dae247b2498cc3e451daed18df9729047
generated_at: 2026-12-14T10:39:26.094217+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/api-keys/tests/api-keys-list-loading.spec.ts

## Purpose
Vitest spec for the `ApiKeysList` view. It checks that the credentials table shows the app's loading label (`generic.loading-state`) while the list loads, not the half-filled `generic.loading` ("loading {load}") text. It also checks that a failed read makes the empty table say the load failed rather than "no data".

## Key elements
- `wireModulesIntoCore()`: called at import time to register the modules with the core before anything is mounted.
- `vi.mock('@api', ...)`: keeps the real exports but replaces `listApiKeys` with a promise that never resolves, so the table stays in its loading state.
- `router`: a memory-history router with a `/:locale` parent (`RouterView`) whose children come from `collectModuleRoutes(enabledModules)`. It is the real route tree, so the list's links resolve.
- `beforeEach`: sets a fresh Pinia and loads the `en` locale.
- Test "ApiKeysList loading text": navigates to `/en/api-keys`, mounts `ApiKeysList` with the router, vuetify and i18n plugins, and flushes promises. It asserts that `.v-data-table-rows-loading` text equals `i18n.global.t('generic.loading-state')`.
- Test "ApiKeysList failed load": makes `listApiKeys` reject once with `Error('network down')`. It then asserts that the table text contains "Couldn't load this list. Try again." and does not contain "No data available".

## Relationships
- `src/modules/api-keys/views/ApiKeysList.vue`: the component under test, imported and mounted directly.
- `tests/support/unit/wire-modules.ts`: provides `wireModulesIntoCore`, which is called at the top of the spec so the module routes and registry are available.

## Notes
- The failed-load test uses `mockRejectedValueOnce`. Other tests get the never-resolving default.
- The failure assertion matches a hard-coded English string, while the loading assertion goes through `i18n.global.t`.
- The wire-modules import uses a relative path with a `.ts` extension.

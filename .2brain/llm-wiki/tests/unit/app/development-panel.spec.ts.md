---
source: tests/unit/app/development-panel.spec.ts
source_sha256: 00fa486484837bdec10b93607d8ab7d1ca743ba10154b1b4fb8f759da0312c15
context_sha256: 8fa0f98726ce2977446efdb501a5246d6fae1808125bad15a558a6554f9a43e3
generated_at: 2026-12-14T08:55:18.567095+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/development-panel.spec.ts

## Purpose
Vitest unit spec for the development panel (`src/app/dev/DevelopmentPanel.vue`). It checks that the panel draws one block per enabled module plus a kernel ("core") block, links only to routes the current user may open, lists the local services, and keeps working when any module is removed. It has no `requires-module` header on purpose: it reads the registry and must survive removing any module.

## Key elements
- `holder` / `vi.mock('@/modules')`: replaces `enabledModules` with a getter backed by `holder.modules`, so each case sets the registry before mounting. The router built at import keeps every route.
- `realModules`: snapshot of the build's real enabled modules, restored in `beforeEach`.
- `EXTRA_BLOCKS` / `expectedCards(modules)`: the expected card order — each module's `devBlocks` (using `module ?? name`), then `core`.
- `mountPanel()`: mounts the panel with pinia, the real router, i18n and Vuetify.
- `linkedRoutes(panel)` / `blockModules(panel)`: read `data-route` from `[data-test=dev-link]` and `data-module` from `[data-test=dev-block]`.
- `requested` / `recordRequest`: record request paths through MSW's `request:start` event.
- `beforeEach` / `afterEach`: a fresh pinia, reset request log and modules, then unmount and `resetConfig()`.
- Test groups:
  - **the blocks**: every module has `devBlocks`, and the blocks match `expectedCards`. Every line route owned by an enabled module exists in the router, with a canary that the list is non-empty. A sample module's blocks appear only while it is enabled. Removing any module drops its block and the links to its routes. With no modules, only `core` and the services remain.
  - **a line with a detail**: the detail follows `publicConfig` after `loadConfig()` with only a `/config` request, and a line with no detail draws none.
  - **the links follow the menu rule**: a guest sees `Login` and no `access === 'auth'` route, and a server-only line shows "server only, proven by tests" with no link.
  - **the services**: the API service links `/livez`, `/readyz` and `/config`.
  - **the sample pinned button**: `dev-sample-press` clicks drive a `nav-badge` count (shows `2` after two presses).

## Relationships
- Uses `tests/support/unit/msw-server.ts` (`server`) to stub `GET */config` and listen to requests.
- Uses `tests/support/unit/config-answer.ts` (`configAnswer()`) for the stubbed config body.
- Imports `CORE_BLOCK`, the real router, i18n, the config store (`loadConfig`, `publicConfig`, `resetConfig`) and Vuetify from `src/`.
- `src/main.ts` and `tests/support/unit/wire-modules.ts` are graph neighbors, but this file does not import them directly. It mocks `@/modules` itself rather than using the wiring helper.
- The two `http-validate-*` specs are sibling unit tests that share the same MSW support setup; there is no direct interaction.

## Notes
- The module mock reassigns `holder.modules` inside the mock factory, so `realModules` must be captured after the mock is evaluated, as it is at module top level.
- Cases that mount more than once unmount the earlier wrapper themselves. `afterEach` unmounts only the last one.

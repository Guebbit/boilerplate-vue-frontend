---
source: tests/unit/app/development-panel.spec.ts
source_sha256: 0e162132f0f0e875bde451facb9da3be1902d8d30a4e581508cfbe2948deef30
context_sha256: fc17bee17d2d12cc8ce52a6f72a0bc886cc2188a576188b351eab0ec77f2a3ba
generated_at: 2026-12-14T12:08:08.946000+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/development-panel.spec.ts

## Purpose
Unit tests for the development panel (`src/app/dev/DevelopmentPanel.vue`). The panel shows one block per enabled module, links only to routes the current viewer may open, and lists the local services. The file carries no `requires-module` header on purpose. It reads the module registry, so it keeps working when any module is removed.

## Key elements
- **`holder` and the `@/modules` mock**: `vi.hoisted` state plus a `vi.mock` that exposes `enabledModules` through a getter. It starts as the real modules, and a case assigns `holder.modules` before it mounts the panel. `realModules` is a snapshot of the real list.
- **`expectedCards(modules)`**: computes the expected block order. It lists each module's `devBlocks` (using `block.module ?? name`) and then the extra `core` block (`EXTRA_BLOCKS`).
- **`mountPanel()`**: mounts the panel with the test pinia, the real router, the real i18n and Vuetify.
- **`signInWith(rules)`**: calls `signInForTest()`, then `useSessionStore().setViewer(VIEWER, rules)` with tenant and platform rules.
- **`linkedRoutes` and `blockModules`**: read `data-route` from `[data-test=dev-link]` elements and `data-module` from `[data-test=dev-block]` elements.
- **`requested` and `recordRequest`**: record the paths of requests the MSW server receives, through its `request:start` event.
- **Test groups**:
  - *the blocks*:
    - Every enabled module has at least one `devBlocks` entry, and the rendered blocks match `expectedCards`.
    - Every line whose owner is enabled names a route that `router.hasRoute` finds. The check includes `CORE_BLOCK` and has a canary assertion that at least one route was checked.
    - A sample module's blocks appear only while that module is enabled.
    - Removing any module removes its block and every link to its routes.
    - With no modules enabled, only `core` and the services remain.
  - *a line with a detail*:
    - A line's `detail()` follows `publicConfig` once `loadConfig()` resolves. It shows "not known yet" first, then `support@example.com`.
    - That update makes no request except `/config`.
    - Lines without a detail render no `dev-detail` element.
  - *the links follow the menu rule*:
    - A guest sees `Login` and no `meta.access === 'auth'` route.
    - A viewer with `read User` sees `UsersList` and not `Admin` or `Login`.
    - A viewer with a platform `read ObservabilitySnapshot` rule sees `Admin`.
    - Server-only lines show "server only, proven by tests" with no link.
  - *the services*: the `[data-service=api]` links end in `/livez`, `/readyz` and `/config`.
  - *the sample pinned button*: clicking `dev-sample-press` shows a `nav-badge` that counts presses and reaches 2 after two clicks.

## Relationships
- Uses the shared test helpers `msw-server` (`server`), `config-answer` (`configAnswer`) and `fake-session` (`signInForTest`) from `tests/support/unit/`.
- It mocks `@/modules`, which is the registry that `src/main.ts` wires up.
- It relies on module `devBlocks` and routes from modules such as api-keys and notes. This is only implied by the neighbor links, and the file names no module.

## Notes
- The router is built at import time and keeps every route, whatever the mocked registry holds. That is how the tests show the panel hides links to modules the build does not enable.
- Each test mounts its own wrapper. `afterEach` unmounts it, calls `resetConfig()`, and removes the MSW listener. `beforeEach` creates a fresh pinia and restores `holder.modules`.
- Tests that mount the panel more than once in a case (the sample-module test and the per-module removal loop) unmount each panel themselves.

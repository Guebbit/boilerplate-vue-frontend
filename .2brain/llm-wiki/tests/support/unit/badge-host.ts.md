---
source: tests/support/unit/badge-host.ts
source_sha256: 5bb08c2779d0bddb95f6c98a66df9200ae8554500daaf19ef077b19dadac523f
context_sha256: 0b4327eb727c765292e31f017746192334f960e9eb45f3d73dd10105d2c10b0f
generated_at: 2026-12-14T12:02:54.966841+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/badge-host.ts

## Purpose
Test helper that mounts a badge's setup function (or any composable) the way the app shell does: inside a component, under a Vue Router instance. This gives route-change triggers a real route to watch. It also provides a helper that simulates the browser tab becoming visible or hidden.

## Key elements
- **`mountBadge(setup)`**: async. Builds a router with a memory history and three routes (`/`, `/a`, `/b`), each rendering a blank component. It pushes `/` and waits for `router.isReady()`. It then mounts a host component whose `setup()` calls the supplied `setup` and renders nothing. It returns `{ router, wrapper, result }`, where `result` is whatever `setup` returned and `router` is there so tests can navigate.
- **`setVisibility(state)`**: sets `document.visibilityState` to `'visible'` or `'hidden'` with `Object.defineProperty` (configurable). It then dispatches a `visibilitychange` event on `document`.
- **`Blank` / `renderNothing`**: internal render-nothing helpers. They are not exported.

## Relationships
Neighbors are `src/modules/webhooks/tests/auto-disabled-badge.spec.ts` and `tests/unit/kernel/use-badge-refresh.spec.ts`. Both are unit specs that sit next to this helper in the graph. They fit its purpose: mounting badge logic under a router, navigating, and toggling tab visibility to exercise refresh triggers. The file itself imports only `vue-router`, `@vue/test-utils` and `vue`.

## Notes
- `result` is read right after `mount` returns, which works because `setup()` runs synchronously during mounting.
- The router is installed only as a plugin. No app-level providers other than the router are set up.
- `setVisibility` overwrites `document.visibilityState` and never restores it. Tests that need the original value must reset it themselves.

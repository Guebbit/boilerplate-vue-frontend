---
source: tests/support/unit/badge-host.ts
source_sha256: 5bb08c2779d0bddb95f6c98a66df9200ae8554500daaf19ef077b19dadac523f
context_sha256: 2f835868d8b46b949e00e63d6c7762e71a94e2def4f74ec0e4a59f5464264b7a
generated_at: 2026-12-29T06:18:55.363719+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/badge-host.ts

## Purpose
Test helpers for unit-testing "badge" composables (badge accessors) the way the shell runs them: inside a mounted component, under a router, so route-change triggers have a route to watch. It also provides a helper to simulate tab visibility changes.

## Key elements
- `mountBadge(setup)`: Async. Creates a router with memory history and three blank routes (`/`, `/a`, `/b`), pushes `/` and awaits `router.isReady()`. It then mounts a render-nothing host component whose `setup()` calls the supplied function, with the router installed as a plugin. It returns `{ router, wrapper, result }`, where `result` is whatever `setup` returned.
- `setVisibility(state)`: Overrides `document.visibilityState` with `'visible'` or `'hidden'` (via `Object.defineProperty`, configurable) and dispatches a `visibilitychange` event on `document`, as a browser does.
- `Blank` and `renderNothing` (module-private): a no-op page component and a no-op render function.

## Relationships
Shared support code for the badge-related specs:
- `src/modules/account/tests/verification-banner.spec.ts`
- `src/modules/webhooks/tests/auto-disabled-badge.spec.ts`
- `tests/unit/kernel/use-badge-refresh.spec.ts`

Per the file's own docs, these specs mount badge setups with `mountBadge`, navigate with the returned router, and toggle tab visibility with `setVisibility`. This covers the route-change and visibility triggers of the refresh behavior.

## Notes
- Only `/`, `/a` and `/b` exist, so tests can navigate only between those paths.
- `setVisibility` redefines `document.visibilityState` and the override persists on `document` until a test changes it again, so tests may need to reset it to `'visible'`.
- `result` is assigned during `setup()`, which runs synchronously inside `mount`, so it is populated by the time `mountBadge` returns.

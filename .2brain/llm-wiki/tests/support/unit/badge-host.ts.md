---
source: tests/support/unit/badge-host.ts
source_sha256: 5bb08c2779d0bddb95f6c98a66df9200ae8554500daaf19ef077b19dadac523f
context_sha256: e1390a3a89d4e334fab2f532c27607e25ec5ec6185832b5ea5dba1c5e4007e12
generated_at: 2026-12-14T08:51:15.733478+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/unit/badge-host.ts

## Purpose
Test helper that mounts a badge's setup the way the shell runs it: inside a Vue component, under a `vue-router` instance. This gives route-change triggers a real route to watch. It also provides a helper for simulating tab visibility changes.

## Key elements
- `mountBadge<T>(setup)` — async. Creates a router with a memory history and three routes (`/`, `/a`, `/b`), each rendering a blank page. It pushes `/` and awaits `router.isReady()`. It then mounts a host component whose `setup()` calls the supplied `setup` function and renders nothing. It returns `{ router, wrapper, result }`: `router` is for navigating in tests, `wrapper` is the mounted test-utils wrapper, and `result` is whatever `setup` returned.
- `setVisibility(state)` — sets `document.visibilityState` to `'visible'` or `'hidden'` using `Object.defineProperty` (configurable). It then dispatches a `visibilitychange` event on `document`, as a browser would.
- `Blank` and `renderNothing` — internal, non-exported. They are a render-less page component and the host's render function.

## Relationships
- Used by `tests/unit/kernel/use-badge-refresh.spec.ts`, which relies on these helpers to run the badge-refresh composable under a router and to drive route-change and visibility triggers.

## Notes
- The router is installed as a plugin through `global.plugins`, so the composable under test can call router APIs inside `setup`.
- `setVisibility` overrides `visibilityState` as an own property on `document` and does not restore it. Tests that depend on the original value need to reset it themselves.
- Only the routes `/`, `/a` and `/b` exist. Navigating anywhere else won't match a route.

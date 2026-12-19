---
source: tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts
generated_at: 2026-12-19T06:42:14.862015+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts

## Purpose
Vitest unit tests for the `useResetOnViewerChange` composable. They check that a store's per-person state is reset only when the signed-in person leaves or is replaced. A first sign-in or a refresh of the same person's record must not trigger a reset.

## Key elements
- **`viewerOf(id)`**: helper that builds a viewer object (`id`, `email` derived from the id, `role: 'customer'`, `verified: true`).
- **`beforeEach` setup**: activates a fresh Pinia with `setActivePinia(createPinia())`, creates `reset` as a `vi.fn()` stub, and calls `useResetOnViewerChange(reset)`.
- **Test cases**, each setting `useSessionStore().viewer` and awaiting `nextTick()` between changes:
  - First sign-in (undefined → viewer `a`): `reset` is not called.
  - Sign-out (viewer `a` → `undefined`): `reset` is called once.
  - Replacement (viewer `a` → viewer `b`): `reset` is called once.
  - Same person refreshed (viewer `a` → viewer `a` with a new email): `reset` is not called.

## Relationships
This file has no dependency-graph neighbors. It imports `useSessionStore` (from `@/infrastructure/session.ts`) and the composable under test (from `@/infrastructure/utils/use-reset-on-viewer-change.ts`), but neither is a tracked neighbor.

## Notes
- The tests rely on `await nextTick()` after each `viewer` assignment, so the composable's reaction is asynchronous (flushed on the next tick).
- The tests suggest the composable decides by viewer identity (`id`), not object identity or other fields. A new object with the same `id` and a changed email does not reset.

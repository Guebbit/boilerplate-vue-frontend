---
source: tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts
generated_at: 2026-12-14T12:27:08.528537+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts

## Purpose
Vitest unit tests for the `useResetOnViewerChange` composable. They check that a store's per-person state is reset only when the signed-in person leaves or is replaced. A first sign-in or a refresh of the same person's record must not trigger a reset.

## Key elements
- `viewerOf(id)`: helper that builds a viewer object (`id`, `email`, `role: 'customer'`, `verified: true`).
- `beforeEach`: activates a fresh Pinia instance, creates `reset` as a `vi.fn()` stub, and registers it with `useResetOnViewerChange(reset)`.
- Test cases, each changing `useSessionStore().viewer` and awaiting `nextTick()` before asserting:
  - First sign-in (`undefined` → viewer `a`): `reset` is not called.
  - Sign-out (viewer `a` → `undefined`): `reset` is called once.
  - Replacement (viewer `a` → viewer `b`): `reset` is called once.
  - Same-person refresh (viewer `a` → viewer `a` with a new email): `reset` is not called.

## Relationships
- No graph neighbors are recorded for this file. It is a standalone spec.
- It exercises `useResetOnViewerChange` (imported from the `use-reset-on-viewer-change` module under `@/infrastructure/utils/`) and drives it by assigning the `viewer` property of `useSessionStore` (from `@/infrastructure/session.ts`).
- Uses `pinia` and Vue's `nextTick`.

## Notes
- The tests rely on `nextTick()` to let the composable's reactive reaction to `viewer` run. Each state change is followed by an await.
- The tests imply that a viewer is treated as the same person when its `id` matches. A changed email alone does not count as a change.

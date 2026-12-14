---
source: tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts
source_sha256: 95cd7eae14528c792d8af2cbe9829a1be167d55ff8ff20661687bd903da53106
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:11:40.936360+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts

## Purpose
Vitest unit tests for the `useResetOnViewerChange` composable. They pin down when a store's per-person state gets reset: when the viewer signs out or is replaced by a different account, and not on the first sign-in or when the same person's record is merely refreshed.

## Key elements
- **`viewerOf(id)`**: helper that builds a viewer object (`id`, `email` derived from the id, `role: 'customer'`, `verified: true`).
- **`reset`**: a `vi.fn` stub passed to `useResetOnViewerChange` in `beforeEach`, after a fresh Pinia is created and activated with `setActivePinia(createPinia())`.
- **Test cases** (each sets `useSessionStore().viewer` and awaits `nextTick()` between changes):
  - First sign-in (`undefined` → viewer `a`): `reset` is not called.
  - Sign-out (viewer `a` → `undefined`): `reset` is called once.
  - Account replacement (viewer `a` → viewer `b`): `reset` is called once.
  - Same-person refresh (viewer `a` → viewer `a` with a different email): `reset` is not called.

## Relationships
This file has no dependency-graph neighbors. It is a standalone spec that exercises the composable and the session store only through its imports (`useResetOnViewerChange` and `useSessionStore`).

## Notes
- The tests imply that the composable compares viewer identity by `id` rather than by object reference or other fields, since a new object with a changed email does not trigger a reset.
- Each test awaits `nextTick()` after every `viewer` change, so the composable's reaction to the store runs asynchronously (watcher-style) rather than synchronously.

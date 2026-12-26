---
source: tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts
source_sha256: 95cd7eae14528c792d8af2cbe9829a1be167d55ff8ff20661687bd903da53106
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:57:57.074472+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-reset-on-viewer-change.spec.ts

## Purpose
Unit tests for the `useResetOnViewerChange` composable. They check that a store's per-person state is reset only when the viewer signs out or is replaced by a different account. It must not reset on the first sign-in, and it must not reset when the same person's record is refreshed.

## Key elements
- `viewerOf(id)`: helper that builds a viewer object (`id`, `email` of `<id>@x.test`, `role: 'customer'`, `verified: true`).
- `describe('useResetOnViewerChange')`: its `beforeEach` sets a fresh active Pinia, creates `reset` as a `vi.fn()` stub, and calls `useResetOnViewerChange(reset)`.
- Test cases, each setting `useSessionStore().viewer` and awaiting `nextTick()` between changes:
  - First sign-in (`undefined` → viewer `a`): `reset` is not called.
  - Sign-out (`a` → `undefined`): `reset` is called once.
  - Replacement (`a` → `b`): `reset` is called once.
  - Refresh of the same person (`a` → `a` with a new email): `reset` is not called.

## Relationships
- No graph neighbors are listed for this file.
- It imports `useSessionStore` (from `@/infrastructure/session.ts`) and `useResetOnViewerChange` (the unit under test), plus Pinia, Vue's `nextTick`, and Vitest.

## Notes
- The tests rely on `await nextTick()` to flush the watcher after each viewer change. Without it, the assertions would run before the composable reacts.
- The "same person" check is evidently by `id`, not by object identity or other fields. The refresh test replaces the object and changes only the email.
- `useResetOnViewerChange` is called outside any component in `beforeEach`. The tests don't set up an explicit component or effect scope.

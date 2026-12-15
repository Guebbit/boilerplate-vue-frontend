---
source: tests/unit/ui/use-leave-guard.spec.ts
source_sha256: e5eedd3abe897272d005ef09070c4f5f8f097027c39c5eec4412ed61f3d08ea6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:42:52.521601+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-leave-guard.spec.ts

## Purpose
Vitest unit tests for the `useLeaveGuard` composable (`src/ui/composables/use-leave-guard.ts`). They check that a dirty staff form asks for confirmation before a navigation discards it, and stays silent when nothing would be lost: the form is clean, was just saved, or the session is already over.

## Key elements
- **`registered` (via `vi.hoisted`)**: holds the guard function that the composable passes to the mocked `onBeforeRouteLeave` from `vue-router`. Tests call `registered.guard?.()` directly.
- **Test setup**: a fresh Pinia, a shared `dirty` ref, and `signedIn` and `answer` flags. `useDialogStore().confirm` is replaced with a spy that resolves to `answer`. The composable runs inside an `effectScope`, which is stopped after each test so listeners are removed.
- **Core cases**:
  - A clean form leaves without a prompt.
  - A dirty form prompts. Declining returns `false` and accepting returns `true`.
  - Caller-supplied `title` and `confirmLabel` are passed to `confirm`, and the default `cancelLabel` is kept.
  - After `markSaved()` the guard stays silent even while `dirty` is still true.
  - It prompts again once the form has become clean and is then edited again.
  - A signed-out session leaves silently.
- **`beforeunload` test**: the event is default-prevented only while the form is dirty, and not after `markSaved()`.
- **`with a commit step` block**: the third argument to `useLeaveGuard` is a `commit` callback that returns whether anything is still unsaved.
  - No prompt is shown if `commit` reports nothing unsaved.
  - One prompt is shown if it reports unsaved work.
  - `commit` is not called when the form is clean or the session is over.
  - `commit` is never called for `beforeunload`.
  - If the viewer stays, focus returns to the field that `commit` blurred.
  - If the viewer leaves, focus is not restored.

## Relationships
This file has no graph neighbors. It is self-contained and interacts only through its imports and mocks:
- Mocks `vue-router`'s `onBeforeRouteLeave` to capture the guard.
- Replaces the `confirm` method on the dialog store (`useDialogStore`) with a spy.

## Notes
- The `vue-router` mock only keeps the most recent registered guard. The caller-words test and the `commit` block therefore each create an extra scope, and the latest registration is the one under test.
- The `commit` tests use a real `<input>` attached to `document.body`, so that focus and blur behave as they do in a browser.
- The `commit` mock blurs the field to simulate the real step saving the focused cell.
- The `beforeunload` tests rely on `await nextTick()` to let the listener update after `dirty` or `markSaved()` changes.

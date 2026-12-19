---
source: tests/unit/ui/use-leave-guard.spec.ts
generated_at: 2026-12-19T06:49:08.577111+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-leave-guard.spec.ts

## Purpose
Vitest unit tests for the `useLeaveGuard` composable (`src/ui/composables/use-leave-guard.ts`). They check that a dirty staff form asks for confirmation before a navigation discards it, and stays silent when nothing would be lost: the form is clean, was just saved, or the session is already over.

## Key elements
- **`registered` (via `vi.hoisted`)**: holds the guard function that the composable passes to the mocked `onBeforeRouteLeave`, so tests can call it directly.
- **`vi.mock('vue-router')`**: replaces `onBeforeRouteLeave` with a stub that captures the guard.
- **Test setup**: creates a fresh Pinia, resets the `dirty` ref, and sets `signedIn` and `answer` flags. It replaces the dialog store's `confirm` with a spy that resolves to `answer`. It runs `useLeaveGuard(dirty, () => signedIn)` inside an `effectScope`, which `afterEach` stops so listeners don't leak.
- **Main cases**:
  - A clean form leaves without a prompt.
  - A dirty form prompts, and the guard resolves `false` if the viewer stays or `true` if they accept.
  - Custom dialog `title` and `confirmLabel` are passed through, and the default `cancelLabel` is kept.
  - After `markSaved()`, the guard stays silent even though the form still reads dirty. It prompts again once the form goes clean and is then dirtied again.
  - A signed-out session leaves silently.
  - A `beforeunload` event is default-prevented only while the form is dirty and unsaved.
- **`with a commit step` block**: passes a `commit` function as the third argument. A `commit` that leaves nothing unsaved lets the guard leave without a prompt. One that leaves something unsaved leads to exactly one prompt.
  - `commit` is not called when the form is clean or the session is over.
  - `commit` is never called for `beforeunload`.
  - If the viewer stays, focus returns to the field that `commit` blurred. If they leave, focus is not restored.

## Relationships
- The file has no graph neighbors. It imports `useLeaveGuard` from `src/ui/composables/use-leave-guard.ts` (the code under test) and `useDialogStore` from the UI dialog module, but no dependency-graph links are recorded.
- It uses a real Pinia instance, stubs the dialog store's `confirm`, and mocks `vue-router`'s `onBeforeRouteLeave`.

## Notes
- The guard's return value is synchronous (`true`) when no prompt is needed and a promise when it asks. Tests use `expect(...).toBe(true)` in the first case and `.resolves` in the second.
- `registered.guard` is overwritten each time the composable runs. The `commit` tests start a second scope in their own `beforeEach`, so the guard they call is the latest registration, not the outer one.
- The `beforeunload` tests rely on a `nextTick` before dispatching, which suggests the listener is attached or removed in response to reactive changes.
- The `commit` tests use a real `<input>` attached to `document.body` so focus and blur behave like a browser.

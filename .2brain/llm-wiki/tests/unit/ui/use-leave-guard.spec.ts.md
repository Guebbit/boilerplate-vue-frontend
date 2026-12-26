---
source: tests/unit/ui/use-leave-guard.spec.ts
source_sha256: e5eedd3abe897272d005ef09070c4f5f8f097027c39c5eec4412ed61f3d08ea6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-25T00:02:55.112754+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-leave-guard.spec.ts

## Purpose
Vitest unit tests for the `useLeaveGuard` composable. They check that a dirty staff form asks for confirmation before a navigation discards its work. They also check that the guard stays silent when nothing would be lost: the form is clean, was just saved, or the session is already over.

## Key elements
- **Router mock**: `vue-router`'s `onBeforeRouteLeave` is mocked with `vi.hoisted`. It captures the guard the composable registers in `registered.guard`, so tests can call it directly.
- **Test setup**:
  - Each test gets a fresh Pinia and an `effectScope`, which is stopped afterward so no listener outlives the test.
  - `useDialogStore().confirm` is replaced with a spy that resolves to a controllable `answer`.
  - Shared state: a `dirty` ref and a `signedIn` flag, passed to the composable as `useLeaveGuard(dirty, () => signedIn, commit?, texts?)`.
- **Core cases**:
  - A clean form leaves without a prompt.
  - A dirty form asks. It resolves `false` if the viewer stays and `true` if they accept.
  - Custom `title` and `confirmLabel` are passed to `confirm`, and the default `cancelLabel` is kept.
  - `markSaved()` silences the guard even while `dirty` is still true.
  - The guard asks again once the form has gone clean and been edited again after a save.
  - A signed-out session leaves silently.
- **`beforeunload`**: the event is default-prevented only while the form is dirty and not saved. A clean form and a form after `markSaved()` don't prevent it.
- **`with a commit step` suite**: passes a mocked `commit` function as the third argument.
  - `commit` is called once per route leave, and only when the form is dirty and the viewer is signed in.
  - If `commit` returns `false` (nothing unsaved), the guard leaves without asking.
  - If it returns `true`, the guard asks once.
  - `commit` is never called for `beforeunload`, which still prevents the unload.
  - The mock blurs a real, attached input, mimicking how the real step saves the focused cell. If the viewer stays, focus returns to that field. If they leave, focus is left alone.

## Relationships
This file has no graph neighbors. It is a standalone spec: it imports `useLeaveGuard` and `useDialogStore` and mocks `vue-router`'s `onBeforeRouteLeave`, but it has no tracked dependency edges to other files.

## Notes
- The guard is invoked synchronously and returns a plain `true` when nothing needs asking. It returns a Promise only when it asks, which is why some assertions use `toBe(true)` and others use `resolves`.
- The router mock keeps only the most recently registered guard. Tests that create a second composable instance, such as the custom-text test and the `commit` suite, rely on that last registration replacing the one from `beforeEach`.
- Tests that rely on watchers, such as the `beforeunload` and re-dirty cases, call `await nextTick()` before asserting.

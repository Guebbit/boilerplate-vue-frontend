---
source: tests/unit/ui/use-leave-guard.spec.ts
generated_at: 2026-12-14T12:47:14.899842+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-leave-guard.spec.ts

## Purpose
Vitest unit tests for the `useLeaveGuard` composable (`use-leave-guard.ts`, imported via the `@/ui/composables/` alias). The suite checks that a dirty staff form asks for confirmation before a navigation discards its work. It also checks that the guard stays silent when nothing would be lost: the form is clean, was just saved, or the session is already over.

## Key elements
- **`registered`** (`vi.hoisted`): holds the guard function the composable registers. A mocked `vue-router` `onBeforeRouteLeave` writes it here, so tests can call the guard directly.
- **Test setup**: each test gets a fresh Pinia and a shared `dirty` ref. Closures supply the `signedIn` and `answer` values. `useDialogStore().confirm` is replaced with a spy that resolves to `answer`. The composable runs inside an `effectScope`, which is stopped after each test so listeners don't leak.
- **Top-level tests** cover these cases:
  - A clean form leaves without a prompt.
  - A dirty form prompts. The leave is cancelled (`false`) if the viewer stays and allowed (`true`) if they accept.
  - A custom dialog `title` and `confirmLabel` (the fourth argument) are used, and the other labels fall back to defaults. `cancelLabel` is still any string.
  - `markSaved()` silences the guard even while the form still reads dirty.
  - A saved form that goes clean and is then edited again prompts again.
  - A signed-out session leaves silently.
  - The `beforeunload` event is default-prevented only while the form is dirty and unsaved.
- **`with a commit step`** (third argument to `useLeaveGuard`): a mocked `commit` returns whether anything is still unsaved. It blurs a real attached `<input>`, as the real step blurs the focused cell. Tests cover these cases:
  - The guard leaves without a prompt if `commit` reports nothing unsaved.
  - It prompts once if something is unsaved.
  - `commit` is not called when the form is clean or the session is over.
  - `commit` is never called for `beforeunload`.
  - Focus returns to the blurred field if the viewer stays.
  - Focus is left alone if the viewer leaves.

## Relationships
- The dependency graph lists no neighbors for this file.
- Its imports are `useLeaveGuard` (from the `@/ui/composables/` alias) and `useDialogStore` (from the `@/ui/dialog.ts` alias), plus `vue`, `pinia` and `vue-router`.
- `vue-router`'s `onBeforeRouteLeave` is mocked, and `useDialogStore().confirm` is overridden with a spy.

## Notes
- The guard returns a plain boolean (synchronous) when no prompt is needed, and a promise when it asks. Tests use `toBe(true)` for the first case and `resolves` for the second.
- `beforeunload` tests `await nextTick()` after changing `dirty`, so the listener is up to date. Dispatch happens on the global `window`.
- The signature, as used here, is `useLeaveGuard(dirty, isSignedIn, commit?, dialogText?)`. It returns `{ markSaved }`.

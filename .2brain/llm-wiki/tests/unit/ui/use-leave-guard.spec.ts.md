---
source: tests/unit/ui/use-leave-guard.spec.ts
generated_at: 2026-12-14T09:30:52.027366+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-leave-guard.spec.ts

## Purpose
Vitest unit tests for the `useLeaveGuard` composable (imported via `@/ui/composables/use-leave-guard.ts`). They verify that a dirty staff form asks for confirmation before navigation discards its data, and stays silent when nothing would be lost: the form is clean, it was just saved, or the session is already over.

## Key elements
- **`registered`** (`vi.hoisted`): captures the guard function that the composable passes to the mocked `onBeforeRouteLeave` from `vue-router`, so tests can call it directly.
- **Test setup**: creates a fresh Pinia and replaces `useDialogStore().confirm` with a spy that resolves to a configurable `answer`. It runs `useLeaveGuard(dirty, () => signedIn)` inside an `effectScope` that is stopped after each test. `dirty`, `signedIn` and `answer` are the knobs the tests flip.
- **Main suite** covers:
  - A clean form leaves without asking.
  - A dirty form asks. The leave is cancelled (`false`) if the viewer stays and allowed (`true`) if they accept.
  - Custom dialog `title` and `confirmLabel` are passed through, while the cancel label falls back to a default.
  - `markSaved()` suppresses the prompt even while `dirty` still reads true. The prompt returns once the form goes clean and is then edited again.
  - A signed-out session leaves without asking.
  - A `beforeunload` event is default-prevented only while the form is dirty and unsaved.
- **`with a commit step` suite**: passes a `commit` callback as the third argument. The mock blurs a real focused `<input>` and returns whether anything is still unsaved.
  - If `commit` reports nothing unsaved, the leave proceeds with no dialog.
  - If it reports something unsaved, the dialog is asked once.
  - `commit` is not called when the form is clean or the session is over.
  - `commit` is never called for `beforeunload`.
  - If the viewer stays, focus returns to the field that `commit` blurred. If they leave, focus is not restored.

## Relationships
- This file has no graph neighbors; it is a standalone spec.
- It exercises `useLeaveGuard` and stubs the dialog store's `confirm`, both via `@/` imports, and mocks `vue-router`'s `onBeforeRouteLeave`.
- It uses Pinia and Vue's `effectScope`, `ref` and `nextTick`.

## Notes
- The composable's signature, as exercised here, is `useLeaveGuard(dirty, isSignedIn, commit?, texts?)`. `markSaved` is its return value.
- Some tests `await nextTick()` before checking `beforeunload` or re-dirtying the form, which suggests the composable reacts to `dirty` through watchers.
- The `commit` tests attach a real input to `document.body` so that focus and blur behave as they would in a browser.

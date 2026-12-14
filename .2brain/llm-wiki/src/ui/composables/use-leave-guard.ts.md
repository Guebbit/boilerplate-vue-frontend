---
source: src/ui/composables/use-leave-guard.ts
source_sha256: ff81e1065d054507fc580e3e4be8fa520a283849357f8b9cf5cfd3e5d1d9958d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:29:52.335367+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-leave-guard.ts

## Purpose
A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation asks through the shared confirm dialog, and a tab close or reload gets the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the session has ended (a forced sign-out is not the user's choice to leave).

## Key elements
- `useLeaveGuard(isDirty, isSignedIn, commit?, words?)`: installs the guard for one form.
  - `isDirty`: a readonly ref for whether the form differs from its baseline (the doc points to `useStructureFormValidation().isDirty`).
  - `isSignedIn`: a getter supplied by the caller, so the composable doesn't read the session itself.
  - `commit`: optional. It is called on an in-app leave that would lose work. It saves what it can and returns whether anything is still unsaved. If it returns `false`, the leave proceeds without a question. It is never called on tab close.
  - `words`: optional wording overrides.
- `UseLeaveGuardReturn.markSaved()`: call after a successful save. Create pages navigate away while the form still reads dirty, and that leave must not prompt. The saved flag is cleared once the form reads clean again.
- `LeaveGuardWords`: optional `title`, `message`, `confirmLabel` and `cancelLabel`. Missing parts fall back to the `generic.unsaved-changes-*` translation keys.
- Internal `holdsWork()`: `isDirty && !saved && isSignedIn()`. Both guards use it.

## Relationships
This file has no neighbors in the dependency graph. It relies on external packages and aliased modules only:
- `vue-router`: registers `onBeforeRouteLeave`. Returning `false` or a promise resolving to `false` cancels the navigation.
- `vue`: uses `ref`, `watch`, `nextTick` and `onScopeDispose`.

## Notes
- Before calling `commit` (which may blur the field), the guard remembers `document.activeElement`. If the user chooses to stay, it refocuses that element after `nextTick`, provided the element is still connected.
- The `beforeunload` listener is added only while `holdsWork()` is true and removed otherwise. The source says a permanent listener would keep the page out of the browser's back/forward cache (Firefox). It is also removed on scope dispose.
- The handler sets both `preventDefault()` and `returnValue = ''`. Chromium only shows the prompt when `returnValue` is set, hence the eslint-disable for the deprecated API. Browsers ignore custom text.
- The composable must run inside a component setup, because it uses `onBeforeRouteLeave` and `useDialogStore`.
- The composable does not read the session, because it is a design-system composable. The caller passes `isSignedIn` instead.

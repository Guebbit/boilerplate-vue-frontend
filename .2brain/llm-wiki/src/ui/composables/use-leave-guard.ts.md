---
source: src/ui/composables/use-leave-guard.ts
source_sha256: 66dd173e9c566a3a974bb25da27dcd8bf7571e2f7239be7aa9c36ea1a4a54d5e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:14:12.569585+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-leave-guard.ts

## Purpose
A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation triggers the shared confirm dialog, and closing or reloading the tab triggers the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the user is no longer signed in (a forced sign-out isn't a chosen leave).

## Key elements
- **`useLeaveGuard(isDirty, isSignedIn, commit?, words?)`** is the main export.
  - `isDirty`: a readonly ref for whether the form differs from its baseline.
  - `isSignedIn`: a getter supplied by the caller, because a design-system composable must not read the session itself.
  - `commit`: an optional callback run before an in-app leave prompt. It saves what it can and returns whether anything is still unsaved. Returning `false` lets the leave proceed without a question. A tab close never calls it.
  - `words`: optional overrides for the dialog text.
- **`UseLeaveGuardReturn`** is the return type. It exposes `markSaved()`, which the caller invokes after a successful save. Create pages navigate away while the form still reads dirty, and that leave must not prompt.
- **`LeaveGuardWords`** is the optional wording: `title`, `message`, `confirmLabel` and `cancelLabel`. Omitted parts fall back to the `generic.unsaved-changes-*` translations.

## Relationships
- Uses `useDialogStore().confirm` from `@/ui/dialog.ts` for the in-app leave question. It requests the `warning` color.
- Uses `translate` from `@/i18n` for the default dialog text.
- Uses `onBeforeRouteLeave` from `vue-router` to cancel or allow navigation.
- Takes `isDirty` from the form validation composable (the doc comment names `useStructureFormValidation().isDirty`).

## Notes
- The guard fires only when the form is dirty, hasn't been marked saved, and the viewer is still signed in.
- `markSaved()` sets the saved flag only if the form is currently dirty. The flag resets when the form becomes clean again.
- The `beforeunload` listener is registered only while the guard holds work. A permanent listener would keep the page out of the browser's back/forward cache (Firefox). The listener is also removed on scope disposal.
- The `beforeunload` handler sets `event.returnValue = ''` as well as calling `preventDefault()`. Chromium needs it to show the prompt, so an ESLint deprecation rule is disabled on that line. Browsers ignore custom text there.
- The route-leave hook records `document.activeElement` before `commit` runs, because `commit` may blur it. If the user chooses to stay, it restores focus to that element once `nextTick` resolves, provided the element is still connected.

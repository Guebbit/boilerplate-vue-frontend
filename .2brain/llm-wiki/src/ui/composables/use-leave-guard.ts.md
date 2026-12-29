---
source: src/ui/composables/use-leave-guard.ts
source_sha256: 66dd173e9c566a3a974bb25da27dcd8bf7571e2f7239be7aa9c36ea1a4a54d5e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:12:47.289941+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-leave-guard.ts

## Purpose
A Vue composable that warns before a user discards a dirty form that creates or edits a lasting record. In-app navigation triggers the shared confirm dialog, and a tab close or reload triggers the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the user is no longer signed in (a forced sign-out is not a chosen leave).

## Key elements
- `useLeaveGuard(isDirty, isSignedIn, commit?, words?)` is the main export. It returns `UseLeaveGuardReturn`.
  - `isDirty`: a readonly ref, e.g. from `useStructureFormValidation().isDirty`.
  - `isSignedIn`: a getter supplied by the caller, because a design-system composable must not read the session itself.
  - `commit` (optional): called before an in-app leave prompt. It saves what it can and returns whether anything is still unsaved. Returning `false` leaves without asking. A tab close never calls it.
  - `words` (optional): overrides for the dialog's wording.
- `UseLeaveGuardReturn.markSaved()` is called after a successful save. It sets an internal `saved` flag only if the form is still dirty, so the following navigation is not questioned. The flag resets when the form reads clean again.
- `LeaveGuardWords` has optional `title`, `message`, `confirmLabel` and `cancelLabel`. Any field left out falls back to the default.
- `holdsWork()` is an internal check: `isDirty && !saved && isSignedIn()`. Both guards use it.

## Relationships
- `vue`: uses `ref`, `watch`, `nextTick` and `onScopeDispose`.
- `vue-router`: registers the in-component guard with `onBeforeRouteLeave`. Returning `false` or a promise resolving to `false` cancels the navigation.
- `@/i18n`: `translate` supplies the default texts, using the `generic.unsaved-changes-*` keys (title, message, leave, stay).
- `@/ui/dialog.ts`: `useDialogStore().confirm(...)` shows the confirmation with `color: 'warning'`. It resolves to a boolean for whether to leave.

## Notes
- The `beforeunload` listener is added only while `holdsWork()` is true and removed otherwise. A permanent listener would keep the page out of Firefox's back/forward cache. The listener is also removed on scope dispose.
- The browser prompt sets `event.returnValue = ''` as well as calling `preventDefault()`, because Chromium needs it. An eslint deprecation rule is disabled for that line. Browsers ignore custom text.
- `onBeforeRouteLeave` must be called during component setup. `useLeaveGuard` therefore needs to run in a component or route context.
- When the user chooses to stay, focus is restored to the previously focused element after `nextTick`, if it is still connected. The element is captured before `commit()` runs, because `commit` may blur it.
- Create pages navigate away while the form still reads dirty, so they must call `markSaved()` on success. Without it, that leave would prompt.

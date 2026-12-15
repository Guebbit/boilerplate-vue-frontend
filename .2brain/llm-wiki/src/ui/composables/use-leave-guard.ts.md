---
source: src/ui/composables/use-leave-guard.ts
generated_at: 2026-12-14T11:27:02.205689+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-leave-guard.ts

## Purpose
A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation prompts through the shared confirm dialog, and a tab close or reload gets the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the session has ended (a forced sign-out is not the user's choice to leave).

## Key elements
- **`useLeaveGuard(isDirty, isSignedIn, commit?, words?)`** is the main export. It guards one form.
  - `isDirty` is a readonly ref for whether the form differs from its baseline (the doc names `useStructureFormValidation().isDirty` as the source).
  - `isSignedIn` is a getter supplied by the caller. The caller reads the session because a design-system composable must not.
  - `commit` is optional. It is called before an in-app leave prompt, saves what it can, and returns whether anything is still unsaved. Returning `false` leaves without a question. A tab close never calls it.
  - `words` is optional and overrides the dialog wording. Any omitted part falls back to the `generic.unsaved-changes-*` translations.
- **`UseLeaveGuardReturn`** is the return type. It exposes `markSaved()`, which the caller invokes after a successful save. Create pages navigate away while the form still reads dirty, and that leave must not prompt.
- **`LeaveGuardWords`** is an interface with optional `title`, `message`, `confirmLabel` and `cancelLabel`.

## Behavior
- Internally, `holdsWork()` is true when the form is dirty, not marked saved, and the user is still signed in.
- The `saved` flag resets once `isDirty` becomes `false`.
- `onBeforeRouteLeave` returns `true` when there is nothing to lose. Otherwise it calls `commit` and then `dialog.confirm(...)` with color `warning`. The result is the user's leave/stay decision.
- If the user stays, focus is restored to the previously focused element after `nextTick`, as long as the element is still connected.
- A `beforeunload` handler calls `preventDefault()` and sets `returnValue = ''`.
- That listener is added only while `holdsWork()` is true, and it is removed on scope disposal.

## Relationships
- The dependency graph lists no neighbors for this file, so there are no file-level interactions to document.
- It imports `translate` from `@/i18n` for the default dialog text, `useDialogStore().confirm` from `@/ui/dialog.ts` for the shared confirm dialog, and `onBeforeRouteLeave` from `vue-router`. Because of the router hook, the composable must run inside a routed component's setup.

## Notes
- The `beforeunload` listener is registered only while there is work to lose. A permanent listener keeps the page out of the browser's back/forward cache (Firefox).
- Browsers ignore custom `beforeunload` text. Setting `returnValue` is required because Chromium doesn't show the prompt with `preventDefault` alone, which is why the file carries an ESLint deprecation suppression.
- The focused element is captured before `commit` runs because `commit` may blur it.

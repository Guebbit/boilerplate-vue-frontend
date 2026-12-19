---
source: src/ui/composables/use-leave-guard.ts
source_sha256: ff81e1065d054507fc580e3e4be8fa520a283849357f8b9cf5cfd3e5d1d9958d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:24:02.068204+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-leave-guard.ts

## Purpose
A Vue composable that warns before a user discards a half-typed form that creates or edits a lasting record. In-app navigation prompts through the shared confirm dialog, and a tab close or reload gets the browser's native prompt. It stays silent when nothing would be lost: the form is clean, it was just saved, or the session is over (a forced sign-out is not the user's choice to leave).

## Key elements
- `useLeaveGuard(isDirty, isSignedIn, commit?, words?)` is the composable. It returns `UseLeaveGuardReturn`.
  - `isDirty` is a readonly ref for whether the form differs from its baseline. The doc comment names `useStructureFormValidation().isDirty` as the source.
  - `isSignedIn` is a getter supplied by the caller. The caller reads the session, because a design-system composable must not.
  - `commit` is optional. It is called before an in-app leave prompt. It saves what it can and returns whether anything is still unsaved. Returning `false` leaves without a question. It is never called on a tab close.
  - `words` is an optional `LeaveGuardWords` object that overrides the dialog text.
- `UseLeaveGuardReturn.markSaved()` is called after a successful save. Create pages navigate away while the form still reads dirty, and that leave must not prompt.
- `LeaveGuardWords` has optional `title`, `message`, `confirmLabel` and `cancelLabel` fields. Any field left out falls back to the `generic.unsaved-changes-*` translations.
- `holdsWork()` is an internal check: `isDirty && !saved && isSignedIn()`.

## Relationships
- No graph neighbors are listed for this file.
- It relies on external imports rather than graph-linked files. These are `vue` (`ref`, `watch`, `nextTick`, `onScopeDispose`), `vue-router` (`onBeforeRouteLeave`, where returning `false` or a promise resolving to `false` cancels the navigation), `@/i18n` (`translate` for the default strings) and the dialog store (`useDialogStore().confirm(...)`, shown with `color: 'warning'`).

## Notes
- `saved` is reset to `false` when `isDirty` goes back to `false`, so later edits are guarded again.
- On an in-app leave, the focused element is captured before `commit` runs, because `commit` may blur it. If the user chooses to stay, focus is restored after `nextTick`. This only happens if the element is still connected.
- The `beforeunload` listener is added only while `holdsWork()` is true. A permanent listener would keep the page out of the browser's back/forward cache (Firefox). It is also removed on scope dispose.
- The handler sets `event.returnValue = ''` as well as calling `preventDefault()`. Chromium needs `returnValue` to show the prompt, and an eslint-disable for the deprecation rule marks this. Browsers ignore custom text in this prompt.
- The `beforeunload` watcher uses `immediate: true`, so it also works for a form that is already dirty when the guard is set up.

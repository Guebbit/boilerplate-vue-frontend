---
source: src/ui/organisms/DialogHost.vue
source_sha256: 56291873f1f58731a294e0e962b64a9fa26bf8d2d4139d3fd7dda6ede0244944
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:34:47.167037+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DialogHost.vue

## Purpose
A confirmation dialog host mounted once by the layout. It reads the front entry of the dialog store's queue and renders it as a Vuetify `alertdialog`. Components that need a confirmation call `useDialogStore().confirm(...)` instead of rendering their own dialog. This file is the single place that knows confirmations are Vuetify dialogs.

## Key elements
- `dialogStore` / `queue`: the Pinia dialog store (`useDialogStore`) and its pending questions, oldest first. Only the head is rendered (`current`), one at a time.
- `isOpen`: a writable computed bound to `v-dialog`. It is true while the queue is non-empty. Setting it to `false` (Escape, scrim click) calls `dialogStore.answer(false)`.
- `fullscreen`: from `useFullscreenDialog()`. It makes the dialog fullscreen on phones.
- `titleId` / `messageId`: ids from `useId()` used for `aria-labelledby` and `aria-describedby`.
- `useReturnFocus(() => isOpen.value)`: returns focus to the opening control once the dialog closes.
- Template:
  - `v-dialog` has `role="alertdialog"`, a max width of `DIALOG_MAX_WIDTH.form`, and `data-test="app-dialog"`.
  - The card shows an optional title and the message.
  - An optional link block (`RouterLink` opening in a new tab with `rel="noopener"`, plus a note) sits below the message.
  - The cancel button calls `answer(false)`. The confirm button calls `answer(true)`.
  - Button labels default to `t('generic.cancel')` and `t('generic.confirm')`. The confirm color defaults to `primary`.
- `data-test` hooks: `app-dialog`, `app-dialog-message`, `app-dialog-link`, `app-dialog-link-note`, `app-dialog-cancel`, `app-dialog-confirm`.

## Relationships
This file has no graph neighbors. It imports the dialog store, `DIALOG_MAX_WIDTH`, the fullscreen and return-focus composables, `vue-i18n`, `vue-router` (`RouterLink`) and `pinia` (`storeToRefs`) directly. The layout mounts it.

## Notes
- Every close route other than the confirm button answers `false`. There is no third "dismissed" state, so a dismissed question counts as declined.
- The dialog is named by the title when one is given, and by the message otherwise (`aria-labelledby`). The message is always the description. The link block sits outside `messageId`, so it stays out of the dialog's name and description.
- The `alertdialog` role is set on the Vuetify overlay element, not on the card inside it.
- The link has a larger tap target on small screens (`min-h-11`, reset at `sm:`).

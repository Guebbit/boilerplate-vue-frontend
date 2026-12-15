---
source: src/ui/organisms/DialogHost.vue
source_sha256: 56291873f1f58731a294e0e962b64a9fa26bf8d2d4139d3fd7dda6ede0244944
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:32:18.215965+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DialogHost.vue

## Purpose
A confirmation dialog host that the layout mounts once. It reads the dialog store's queue and renders the front entry as a Vuetify `v-dialog` with `role="alertdialog"`. Components that need a confirmation call `useDialogStore().confirm(...)` and never render a dialog of their own. This file is the one place that knows confirmations are Vuetify dialogs, so restyling every "Are you sure?" means editing it.

## Key elements
- **`dialogStore` / `queue`**: the store from `useDialogStore()`, with `queue` taken via `storeToRefs`. The queue holds pending questions, oldest first.
- **`current`**: the head of the queue (`queue.at(0)`). Only this entry is rendered. The rest wait.
- **`isOpen`**: a writable computed bound to `v-model`. It is `true` while the queue is non-empty. Setting it to `false` calls `dialogStore.answer(false)`.
- **`fullscreen`**: from `useFullscreenDialog()`. The dialog fills the screen on a phone.
- **`titleId` / `messageId`**: ids from `useId()` used for `aria-labelledby` and `aria-describedby`.
- **`useReturnFocus(() => isOpen.value)`**: returns focus to the control that opened the confirmation once it closes.
- **Template**:
  - The dialog is `DIALOG_MAX_WIDTH.form` wide and has `data-test="app-dialog"`.
  - It shows an optional title (`current.title`), the message, and an optional link block.
  - The link block is a `RouterLink` that opens in a new tab (`target="_blank"`, `rel="noopener"`), plus a note under it.
  - The cancel button uses `current.cancelLabel` or falls back to a default translated "cancel" label.
  - The confirm button uses `current.confirmLabel` or falls back to a default translated "confirm" label. Its color is `current.color` or `'primary'`.

## Relationships
This file has no graph neighbors. It imports `useDialogStore`, `DIALOG_MAX_WIDTH`, `useFullscreenDialog`, `useReturnFocus`, `vue-i18n` and `vue-router`, but none of these are tracked as neighbors.

## Notes
- Every way of closing other than the confirm button answers `false`. That covers the cancel button, Escape and a scrim click. There is no third state, so a dismissed question counts as a declined one.
- The dialog's accessible name is the title when one is given, and the message otherwise. The description is always the message.
- The link block sits outside the `messageId` element, so the dialog's name and description stay the question alone.
- The `alertdialog` role is set on the overlay Vuetify marks as the dialog, not on the inner card.
- The card renders only `v-if="current"`.
- The link's `min-h-11` applies below the `sm` breakpoint, where it gives a larger touch target.

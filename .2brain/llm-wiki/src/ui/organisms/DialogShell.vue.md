---
source: src/ui/organisms/DialogShell.vue
source_sha256: d21632360b395df2428e4f6bba8c8454cbad28b228e67b9a3bd13ff3635f9288
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:14:50.981243+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DialogShell.vue

## Purpose
A shared wrapper around `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, returns focus to the opener on close, and clears the form notice when the dialog closes. It renders no markup of its own. The caller supplies the `v-card` and its content through the slot.

## Key elements
- **`isOpen`** is a required `defineModel<boolean>`. It is the two-way `v-model` for whether the dialog is open.
- **Default slot** receives `{ titleId }`. The caller must put this id on the dialog's heading.
- **`titleId`** comes from `useId()`. It is bound to the `v-dialog` as `aria-labelledby`.
- **`fullscreen`** comes from `useFullscreenDialog()` and is bound to `v-dialog`'s `fullscreen` prop. The file's comments say it is true on a phone.
- **`useReturnFocus(() => isOpen.value)`** hands focus back to the control that opened the dialog once it closes.
- **A `watch` on `isOpen`** calls `hideFormNotice()` when the dialog closes, so the "fix the errors" notice goes with it.

## Relationships
It imports three composables:
- `@/ui/composables/use-fullscreen-dialog.ts` provides `useFullscreenDialog`.
- `@/ui/composables/use-form-notice.ts` provides `hideFormNotice`.
- `@/ui/composables/use-return-focus.ts` provides `useReturnFocus`.

The dependency graph lists no other neighbors.

## Notes
- Attributes the shell does not declare fall through to the `v-dialog`. Examples are `max-width`, `data-test`, `role`, `persistent` and `aria-describedby`.
- The caller must apply `titleId` to its heading. Otherwise `aria-labelledby` points at a missing element.
- The caller owns the DOM inside the dialog, because the shell renders only the `v-dialog` and the slot.

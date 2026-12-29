---
source: src/ui/organisms/DialogShell.vue
source_sha256: d21632360b395df2428e4f6bba8c8454cbad28b228e67b9a3bd13ff3635f9288
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:25.610824+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DialogShell.vue

## Purpose
A shared wrapper around `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, and returns focus to the opener on close. It renders no markup of its own. The caller supplies the `v-card` and its content through the default slot.

## Key elements
- **`isOpen` (`defineModel<boolean>`, required)**: two-way `v-model` for whether the dialog is open. It is bound to the inner `v-dialog`.
- **Default slot**: receives `{ titleId }`. The caller must put this id on the dialog's heading, because the `v-dialog` points `aria-labelledby` at it.
- **`titleId`**: generated with `useId()`.
- **`fullscreen`**: from `useFullscreenDialog()`. It is passed to `v-dialog` as `:fullscreen`, and the file's docs say this is true on a phone.
- **`useReturnFocus(() => isOpen.value)`**: hands focus back to the control that opened the dialog once it closes.
- **`watch(isOpen, ...)`**: when the dialog closes, it calls `hideFormNotice()` to clear the "fix the errors" notice.

## Relationships
It imports three composables and has no other graph neighbors:
- `@/ui/composables/use-fullscreen-dialog.ts` supplies the fullscreen flag.
- `@/ui/composables/use-form-notice.ts` supplies `hideFormNotice`.
- `@/ui/composables/use-return-focus.ts` supplies the focus-restoring behavior.

## Notes
- The shell adds no DOM. The `v-card` and everything inside it belong to the caller.
- Attributes the shell doesn't declare fall through to the `v-dialog`. The file lists `max-width`, `data-test`, `role`, `persistent` and `aria-describedby` as examples.
- The slot prop is bound as `:title-id` in the template and typed as `titleId` in the slot signature.
- For the dialog to be announced by its title, the caller must apply `titleId` to its heading.

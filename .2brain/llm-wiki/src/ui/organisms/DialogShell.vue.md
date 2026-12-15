---
source: src/ui/organisms/DialogShell.vue
source_sha256: 7e20919239a19c16b0b1173d3003c8886c01770e0b478401af6dec587f3cd0a7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:32:26.914752+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DialogShell.vue

## Purpose
A thin wrapper around `v-dialog` that every form or step dialog sits in. It makes the dialog fullscreen on phones, labels it by its own heading for screen readers, and returns focus to the opener when it closes. It renders no markup of its own: the caller supplies the `v-card` and its content.

## Key elements
- **`v-model` (`isOpen`)**: a required two-way boolean (`defineModel<boolean>`) that controls whether the dialog is open. It is bound to the inner `v-dialog`.
- **Default slot**: receives `{ titleId }`. The caller should put this id on the dialog's heading.
- **`titleId`**: generated with Vue's `useId()`. It is passed to the `v-dialog` as `aria-labelledby` and to the slot.
- **`fullscreen`**: comes from `useFullscreenDialog()` (`src/ui/composables/use-fullscreen-dialog.ts`) and is bound to `v-dialog`'s `fullscreen` prop. Per the module doc, it is true on a phone.
- **`useReturnFocus(() => isOpen.value)`**: from `src/ui/composables/use-return-focus.ts`. It hands focus back to the opening control once the dialog closes.

## Relationships
- It imports the `useFullscreenDialog` and `useReturnFocus` composables and uses them as described above.
- No other files appear as graph neighbors. The file's own docs say callers render the `v-card` inside the slot.

## Notes
- Attributes the component doesn't declare (e.g. `max-width`, `data-test`, `role`, `persistent`, `aria-describedby`) fall through to the `v-dialog`.
- The heading only labels the dialog if the caller puts the slot's `titleId` on it. Otherwise `aria-labelledby` points at a nonexistent id.

---
source: src/ui/organisms/DialogShell.vue
source_sha256: 7e20919239a19c16b0b1173d3003c8886c01770e0b478401af6dec587f3cd0a7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:34:55.221143+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DialogShell.vue

## Purpose
A shared wrapper around Vuetify's `v-dialog` for form and step dialogs. It makes the dialog fullscreen on phones, names it by its own heading for screen readers, and returns focus to the opener when it closes. It renders no markup of its own beyond the `v-dialog`. The caller supplies the `v-card` and its content through the default slot.

## Key elements
- `isOpen` — a required `defineModel<boolean>()`. It is the two-way `v-model` for whether the dialog is open.
- Default slot — receives `{ titleId }`. The caller puts that id on the dialog's heading.
- `titleId` — generated with `useId()` and bound to the `v-dialog` as `aria-labelledby`. The dialog is therefore announced by its title rather than as "dialog".
- `fullscreen` — comes from `useFullscreenDialog()` and is bound to `v-dialog`'s `fullscreen` prop.
- `useReturnFocus(() => isOpen.value)` — hands focus back to the control that opened the dialog once it closes.

## Relationships
It has no graph neighbors, so no other file in the dependency graph is tied to it. It uses the two composables `useFullscreenDialog` and `useReturnFocus`, and it wraps the global `v-dialog` component.

## Notes
- Attributes the shell does not declare fall through to the `v-dialog`. Examples are `max-width`, `data-test`, `role`, `persistent` and `aria-describedby`.
- The caller must put `titleId` on a heading. Otherwise `aria-labelledby` points at an id that does not exist.

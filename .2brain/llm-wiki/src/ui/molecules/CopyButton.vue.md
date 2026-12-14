---
source: src/ui/molecules/CopyButton.vue
source_sha256: 51c7cad717417e246f7c782737d00ef47212f1bb5cb49284d6f70a700cb00de0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:31:49.853454+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/CopyButton.vue

## Purpose
A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built into the button, so callers can't render one without a glyph.

## Key elements
- **Props** (via `defineProps`):
  - `text`: the string written to the clipboard.
  - `label`: the button's accessible name (`aria-label`); should describe what is being copied.
  - `failureKey`: locale key of the toast shown when the copy fails, worded for what was copied.
- **`copy`**: created by `useCopyToClipboard(failureKey)`; called with `text` on click.
- **`size`**: from `useTouchFriendlySize()`; large under a finger, small under a mouse.
- **Template**: a `v-btn` (`icon`, `variant="text"`) wrapping a lucide `Copy` icon (size 14, `aria-hidden`).

## Relationships
No graph neighbors. It depends on the `useCopyToClipboard` and `useTouchFriendlySize` composables, the `Copy` icon from `lucide-vue-next`, and the globally registered `v-btn` component (not imported here).

## Notes
- `failureKey` is read once during setup, so changing it later has no effect. An ESLint disable for `vue/no-setup-props-reactivity-loss` documents this as intentional: each call site uses a fixed key.
- `v-btn` is the only root element, so attributes such as `data-test` fall through to it.

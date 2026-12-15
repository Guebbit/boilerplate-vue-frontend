---
source: src/ui/molecules/CopyButton.vue
source_sha256: 51c7cad717417e246f7c782737d00ef47212f1bb5cb49284d6f70a700cb00de0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:29:06.151598+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/CopyButton.vue

## Purpose
A Vue single-file component that renders an icon-only button which copies a given text to the clipboard and toasts the outcome (success or failure). The copy icon is built in, so callers cannot ship a button without a glyph.

## Key elements
- **Props** (via `defineProps`, destructured):
  - `text: string` – the text written to the clipboard.
  - `label: string` – the button's accessible name (`aria-label`); should say what is copied.
  - `failureKey: string` – locale key of the toast shown when the copy fails, worded for what was copied.
- **`copy`** – the result of `useCopyToClipboard(failureKey)`. It copies a text and toasts the outcome. It is called as `copy(text)` on click.
- **`size`** – from `useTouchFriendlySize()`. The button is large under a finger and small under a mouse.
- **Template** – a `v-btn` (`icon`, `variant="text"`) containing the lucide `Copy` icon at size 14 with `aria-hidden="true"`.

## Relationships
- No files in the dependency graph are linked to it.
- It imports the composables `useCopyToClipboard` and `useTouchFriendlySize` (from `@/ui/composables/`), plus `Copy` from `lucide-vue-next`. The `v-btn` component comes from the UI framework.

## Notes
- `failureKey` is read once at setup, when `useCopyToClipboard` is called. It is meant to be a fixed key per call site, so later changes to the prop will not update the toast. An ESLint disable for `vue/no-setup-props-reactivity-loss` marks this on purpose.
- `text` is read at click time, so it stays current.
- The button is the only root element, so attributes such as `data-test` fall through to it.

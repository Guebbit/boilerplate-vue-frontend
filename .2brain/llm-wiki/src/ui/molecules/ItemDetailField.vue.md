---
source: src/ui/molecules/ItemDetailField.vue
source_sha256: a5264694143fbb43cc23f9514a415b2f230d534bc914bef7ea9454372517bd34
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:24:48.057961+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ItemDetailField.vue

## Purpose
A read-only Vue molecule that detail pages use to render one label/value pair. Each field has an optional icon tile on the left. The tile's color follows the page accent (`--detail-accent`, set by the view).

## Key elements
- **Props**
  - `label` (required string): the field label, shown as small uppercase text.
  - `value` (optional `string | number | null`): the value to display.
  - `icon` (optional `Component`): an icon component, intended to be a `lucide-vue-next` import. It is rendered at size 20 inside an `aria-hidden` accent tile, and it is not a glyph or emoji string.
  - `fullWidth` (optional boolean): adds `col-span-full` so the field spans the whole containing grid.
- **`displayValue`** (computed): returns `EMPTY_VALUE` when `value` is `undefined`, `null` or `''`. Otherwise it returns `String(value)`.
- **Default slot**: replaces the value area. Its fallback content is `displayValue`.

## Relationships
The graph lists no neighbors, so no interactions with other files are documented here. The parent view is expected to define `--detail-accent`, which the icon tile's `detail-accent` Tailwind colors use.

## Notes
- The icon tile is `aria-hidden`, so the icon carries no accessible meaning. The label and value must convey the information.
- The slot fallback only uses `EMPTY_VALUE` for `undefined`, `null` and `''`. The number `0` is displayed as `"0"`.
- The value container uses `wrap-anywhere`, and the text column uses `min-w-0`. Together they let long values wrap instead of overflowing the grid.

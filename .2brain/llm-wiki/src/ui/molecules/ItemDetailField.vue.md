---
source: src/ui/molecules/ItemDetailField.vue
source_sha256: a5264694143fbb43cc23f9514a415b2f230d534bc914bef7ea9454372517bd34
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:32:21.446935+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ItemDetailField.vue

## Purpose
A read-only atomic field that detail pages use to show one label/value pair. It sits beside an accent-coloured icon tile, and the tile follows the page accent (`--detail-accent`, set by the view).

## Key elements
- **Props**
  - `label: string`: the field label, shown as small uppercase text.
  - `value?: string | number | null`: the value to render.
  - `icon?: Component`: an icon component, expected to be a `lucide-vue-next` import. It is not a glyph or emoji string.
  - `fullWidth?: boolean`: adds `col-span-full` so the field spans the whole containing grid.
- **`displayValue`** (computed): returns `EMPTY_VALUE` when `value` is `undefined`, `null` or `''`. Otherwise it returns `String(value)`.
- **Default slot**: replaces the rendered value. Its fallback content is `displayValue`.
- **Template**: a bordered, rounded card with a two-column grid (`grid-cols-term`).
  - The left column is a 12-unit tile with a gradient from `detail-accent`. It is marked `aria-hidden="true"` and renders the icon at size 20 when one is given.
  - The right column holds the label and the value.

## Relationships
- No graph neighbours are listed, so no interactions with other files in the dependency graph are documented here.

## Notes
- An empty-string value shows the placeholder (`EMPTY_VALUE`). `0` is not treated as empty, so it renders as `"0"`.
- The `EMPTY_VALUE` fallback applies only to the default slot content. Slot content passed in by a parent is rendered as-is.
- The icon is decorative only. The whole tile is `aria-hidden`, so nothing in it is exposed to screen readers.
- The tile colours rely on the `detail-accent` colour token, which resolves from `--detail-accent`. The consuming view must define that variable.
- The value container uses `wrap-anywhere` and `min-w-0`, so long values wrap instead of overflowing.

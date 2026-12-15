---
source: src/ui/molecules/ItemDetailField.vue
generated_at: 2026-12-14T11:29:38.025012+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/ItemDetailField.vue

## Purpose
A read-only Vue component that detail pages use to show one label/value pair. It sits inside a rounded card with an accent-colored icon tile beside the text. The tile follows the page accent, `--detail-accent`, which the view sets.

## Key elements
- **Props** (via `defineProps`):
  - `label: string` is the field label. It renders as small uppercase text.
  - `value?: string | number | null` is the value to display.
  - `icon?: Component` is an icon component, such as a `lucide-vue-next` import. It is not a glyph or emoji string.
  - `fullWidth?: boolean` adds `col-span-full` so the field spans the whole parent grid.
- **`displayValue`** is a computed value. It returns `EMPTY_VALUE` when `value` is `undefined`, `null` or `''`. Otherwise it returns `String(value)`.
- **Template**:
  - A two-column grid (`grid-cols-term`) holds the icon tile and the label/value block.
  - The icon tile is `aria-hidden` and renders `<component :is="icon" :size="20">` only when an icon is passed.
  - The default slot wraps `displayValue`, so callers can supply custom value content.

## Relationships
- The graph lists no neighbors for this file. In the source, it imports `EMPTY_VALUE` from `@/infrastructure/utils/formatters.ts` for the empty-value placeholder. Detail-page views are the intended consumers, and they set `--detail-accent`.

## Notes
- Passing slot content replaces `displayValue`, so the empty-value fallback does not apply to slotted content.
- The `0` value is not treated as empty, because only `undefined`, `null` and `''` are checked. It renders as `"0"`.
- The icon tile is hidden from assistive technology, so the label and value must carry all the meaning.
- The value container uses `wrap-anywhere` and the text column uses `min-w-0`. Together they let long values wrap instead of overflowing.

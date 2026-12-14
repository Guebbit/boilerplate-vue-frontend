---
source: src/ui/molecules/DefinitionRow.vue
source_sha256: b816f95b517227fb494aeb4fb2d3b0ee1f6daf9e8ecfb408e65d1a8971a916d0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:31:53.850147+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/DefinitionRow.vue

## Purpose
A Vue single-file component that renders one label/value row of a `<dl>`. It gives a dense, underlined row suited to a panel listing many facts at once. The module doc contrasts it with `ItemDetailField`, which is a bordered tile with an icon meant for a detail page.

## Key elements
- **`label` prop** (`string`, required): the label text. It must already be translated, because the component does no i18n.
- **Default slot**: the value. A caller can colour or wrap it without this component needing to know why.
- **Template**: a `<div>` with `flex justify-between gap-4 border-b border-on-surface/10 py-1`, wrapping:
  - a `<dt>` showing the label, with the `opacity-muted` class;
  - a `<dd>` holding the slot. It is right-aligned, `font-medium`, `min-w-0` and `wrap-anywhere`.

## Relationships
No graph neighbors. The file imports nothing. The only related component it names is `ItemDetailField`, in a doc comment, as the alternative layout.

## Notes
- The `<div>` wrapping each `<dt>`/`<dd>` pair is the pattern HTML allows inside a `<dl>`. Use the component as a direct child of a `<dl>`.
- `min-w-0` and `wrap-anywhere` on the `<dd>` let long values wrap instead of overflowing the row.

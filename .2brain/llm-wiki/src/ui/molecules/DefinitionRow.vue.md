---
source: src/ui/molecules/DefinitionRow.vue
source_sha256: b816f95b517227fb494aeb4fb2d3b0ee1f6daf9e8ecfb408e65d1a8971a916d0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:29:10.373232+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/DefinitionRow.vue

## Purpose
A single label/value row for a `<dl>`. It renders a dense, underlined row, which suits a panel that lists many facts at once. `ItemDetailField` is the alternative: a bordered tile with an icon, for detail pages.

## Key elements
- **`label` prop (`string`, required):** The label text. The caller must already have translated it, because the component does no i18n.
- **Default slot:** The value. A caller can colour or wrap the value without this component knowing why.
- **Template:** A `<div>` flex row with `justify-between`, `gap-4`, a bottom border (`border-on-surface/10`) and `py-1`.
  - The `<dt>` holds the label, styled `opacity-muted`.
  - The `<dd>` holds the slot. It is right-aligned and `font-medium`, and it uses `min-w-0` and `wrap-anywhere` so long values wrap instead of overflowing.

## Relationships
No graph neighbors. It is a self-contained presentational component. It names `ItemDetailField` in its doc comment only as a design alternative, not as a dependency.

## Notes
- The root element is a `<div>` wrapping `<dt>`/`<dd>`. This is valid inside a `<dl>`, so the parent should be a `<dl>`.
- The label is rendered as given, so pass an already-translated string.

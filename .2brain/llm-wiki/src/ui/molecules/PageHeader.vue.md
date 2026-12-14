---
source: src/ui/molecules/PageHeader.vue
source_sha256: c0549d25bedc3bb4e972f96761aab1916da164bf0615230d8d12a6fc00f0ee3d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:33:15.088334+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/PageHeader.vue

## Purpose
The page hero component. A view whose title isn't simply the translated `route.meta.title` (a dynamic title, or richer markup) renders `PageHeader` itself at the top of its own body.

## Key elements
- **`title` prop** (optional `string`): the hero's title text, used when the default slot isn't overridden.
- **Default slot**: replaces the entire hero content. Fallback content is an `<h1>` showing `title`, plus a decorative gradient bar (`from-primary` to `to-tertiary`, `aria-hidden`).
- **Root `<header>`**: provides vertical padding and a centered `max-w-7xl` container with horizontal padding.

## Relationships
No graph neighbors; the component is self-contained and imports nothing.

## Notes
- The file's doc comment says routes using this component set `meta.customHero: true` so `LayoutDefault` stays out of the way. That is configured on the route, not in this file.
- The decorative bar's horizontal margin comes from the CSS variable `--page-title-bar-margin`, which is defined elsewhere.
- Passing slot content replaces both the `<h1>` and the gradient bar, so a custom slot must supply its own heading and any decoration.

---
source: src/ui/molecules/PageHeader.vue
source_sha256: c0549d25bedc3bb4e972f96761aab1916da164bf0615230d8d12a6fc00f0ee3d
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:30:35.280026+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/PageHeader.vue

## Purpose
A Vue single-file component that renders the page hero (header with title and a decorative accent bar). It is used by views whose title is not simply the translated `route.meta.title`, such as a dynamic title or richer markup. Those views render it themselves at the top of their own body.

## Key elements
- **`title?: string` prop**: the hero's title text. It is shown only when the default slot is not overridden.
- **Default slot**: replaces the whole hero content. Its fallback is:
  - an `<h1>` showing `title` (`text-3xl font-bold tracking-tight`, `lg:text-4xl`);
  - a decorative accent bar (`h-1 w-16`, rounded, `primary` to `tertiary` gradient) with `aria-hidden="true"`.
- **Layout**: a `<header>` with vertical padding (`pt-8 pb-6 lg:pt-10`). Inside it is a centered container (`max-w-7xl`, `px-4`).

## Relationships
No graph neighbors; the component imports nothing and is self-contained.

## Notes
- The module doc comment says a route with `meta.customHero: true` tells `LayoutDefault` to stay out of the way, so a view that renders this component itself does not get a second hero.
- The accent bar's horizontal margin comes from the CSS variable `--page-title-bar-margin`. The component does not define it, so it must be set elsewhere.
- If a view overrides the default slot, both the `<h1>` and the accent bar are dropped. The slot content must supply its own heading and any bar.

---
source: src/app/components/AppNavBarLink.vue
source_sha256: b4a8ec991d288c5dce928b25c4a27cb591b108f4b7765266436ac11c03d493cc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:01:03.984464+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavBarLink.vue

## Purpose
A single desktop nav-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge on the icon. Because the visible label is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).

## Key elements
- **Props** (declared via `defineProps`):
  - `label` (string): the visible, translated text.
  - `icon` (`Component`): a lucide component rendered before the label (size 18, `aria-hidden`).
  - `to` (`RouteLocationRaw`): locale-prefixed destination.
  - `exact?` (boolean): link is current only on this exact route. Intended for an empty-path child such as Home, which the router would otherwise mark active on every page under its parent.
  - `badge?` (number): count shown on the icon; zero or absent shows no badge.
  - `badgeLabel?` (string): the badge's accessible name (e.g. "3 items"); without it Vuetify announces "Badge".
- **Template**: a `v-badge` (color `primary`, `top start`, `offset-x` 16) wrapping a `v-btn` (`variant="text"`, `class="px-3"`, bound to `to` and `exact`) containing the icon and a `<span class="ml-2 capitalize">` label.

## Relationships
No graph neighbors. The doc comment references `AppNavIconButton` as a sibling pattern: it also wraps the button in a badge, but is icon-only and so needs `aria-label` and a tooltip.

## Notes
- The badge wraps the button rather than sitting inside it; nested inside a `v-btn` the count does not show.
- Badge visibility uses `:model-value="Boolean(badge)"` rather than `v-if`, so the element persists and focus is not reset when the count changes.
- `data-test="nav-badge"` is set only while the badge is shown (otherwise `undefined`), so the "no badge" state is testable.
- The label span applies its own `capitalize` text-transform so lowercase dictionary labels match how the drawer renders them.

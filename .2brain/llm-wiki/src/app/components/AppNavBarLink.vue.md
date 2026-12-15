---
source: src/app/components/AppNavBarLink.vue
source_sha256: b4a8ec991d288c5dce928b25c4a27cb591b108f4b7765266436ac11c03d493cc
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:48:56.696430+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavBarLink.vue

## Purpose
One desktop navigation-bar entry: a text link that shows a lucide icon followed by its full label, with an optional count badge over the icon. Because the visible text is the accessible name, it needs no `aria-label` or tooltip (unlike `AppNavIconButton`).

## Key elements
- **Props** (declared via `defineProps`):
  - `label` (string): the visible, translated label.
  - `icon` (`Component`): a lucide component rendered before the label.
  - `to` (`RouteLocationRaw`): locale-prefixed destination.
  - `exact?` (boolean): marks the link current only on this exact route. Intended for an empty-path child such as Home, which the router would otherwise treat as active on every page under its parent.
  - `badge?` (number): count shown on the icon; zero or absent shows no badge.
  - `badgeLabel?` (string): the badge's accessible name (e.g. "3 items"); without it Vuetify announces "Badge".
- **Template**: a `v-badge` (primary color, `top start`, `offset-x` 16) wrapping a `v-btn` (`variant="text"`, `px-3`) bound to `to` and `exact`. Inside are the icon (`size` 18, `aria-hidden="true"`) and a `<span class="ml-2 capitalize">` with the label.

## Relationships
No graph neighbors. The file imports only the `Component` and `RouteLocationRaw` types from `vue` and `vue-router`, and relies on the globally available Vuetify components `v-badge` and `v-btn`. Its comments refer to `AppNavIconButton` as a sibling that follows the same badge-wraps-button pattern.

## Notes
- The badge must wrap the button. Nested inside a `v-btn`, the count does not show.
- Badge visibility uses `:model-value="Boolean(badge)"` rather than `v-if`, so the link stays the same element and keeps focus when the count changes.
- `data-test="nav-badge"` is set only while the badge is shown, so tests can assert that no badge is present.
- The label has its own `capitalize` text transform, so lowercase dictionary labels read the same as the drawer's.

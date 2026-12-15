---
source: src/app/components/AppNavMenu.vue
source_sha256: 79e1a3a726b85c4e7e88520755c64bebd5c852a639a4129fbaf84944ed6d267a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:49:24.830967+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavMenu.vue

## Purpose
A generic dropdown-menu shell built around `AppNavIconButton`. It renders a list of `AppNavItem`s as an accessible `role="menu"` behind a single icon button. It serves both the account menu and the admin menu, so both share the same keyboard and ARIA behavior.

## Key elements
- **Props**
  - `items` (required): `AppNavItem[]` rendered in order as `menuitem`s.
  - `label` (required): translated name, used as tooltip, accessible name and the list's `aria-label`.
  - `icon` (required): activator icon, shown unless `avatar` is set.
  - `description`: folded into the activator's accessible name and shown as a subheader in the menu.
  - `badge`: count shown on the activator.
  - `avatar`, `avatarUrl`, `avatarThumbnailUrl`: show the visitor's picture instead of `icon` (account menu only). The URLs are unresolved and only read when `avatar` is set.
  - `dataTest`, `tour`: forwarded to the activator as `data-test` and `data-tour`.
- **`menuOpen`**: a ref bound to `v-menu` with `v-model`.
- **`listElement`**: a template ref to the `v-list`.
- **`focusFirstItemOnOpen`**: runs on `v-menu`'s `after-enter` event. It is a fallback that focuses the first `[role="menuitem"]`, following the WAI-ARIA APG menu-button pattern.
  - It does nothing if the menu is no longer open.
  - It does nothing if focus is already inside the list.
- **Template**
  - The `v-menu` opens at `bottom end`. Its activator is `AppNavIconButton`, with the badge label built from `t('navigation.badge-items', badge)`.
  - Inside the list, an optional `description` subheader comes first.
  - Each item renders as a `v-list-item` with `role="menuitem"`, `:to="item.to"`, an optional prepended icon, a capitalized title and an optional inline `v-badge`.
  - A group subheader appears above the first item of each run that shares the same `item.group`.
  - A named `#after` slot at the end of the list holds non-page actions such as logout.

## Relationships
- The dependency graph lists no neighbors.
- In the source, it imports `AppNavIconButton` as the menu activator, passing it the `menuProps` from `v-menu`.
- In the source, it imports the `AppNavItem` type and reads `name`, `to`, `icon`, `title`, `badge` and `group` from each item.
- Uses `vue-i18n` (`useI18n`) for badge labels.
- Built on Vuetify's `v-menu`, `v-list`, `v-list-item`, `v-list-subheader` and `v-badge`.

## Notes
- Arrow-key navigation, ArrowDown to open, and Escape to close and return focus come from Vuetify's `v-menu`. This component only adds the menu semantics and the focus fallback.
- The fallback exists because `v-menu`'s own `focusChild()` can run while the opening transition still has the content `visibility: hidden`, which makes `.focus()` silently do nothing.
- The `description` and group subheaders are `aria-hidden="true"`. A heading is not a permitted child of `role="menu"`, and the description is already part of the activator's accessible name.
- Items are keyed by `item.name`, so names must be unique.
- Titles use the `capitalize` class because the dictionary's labels are lowercase.

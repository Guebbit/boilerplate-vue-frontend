---
source: src/app/components/AppNavMenu.vue
source_sha256: 79e1a3a726b85c4e7e88520755c64bebd5c852a639a4129fbaf84944ed6d267a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:01:31.997381+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavMenu.vue

## Purpose
A generic dropdown-menu shell around `AppNavIconButton`. It renders a list of `AppNavItem`s as a `role="menu"` behind a single icon button, and is used for both the account menu and the admin menu so they share one keyboard and accessibility contract.

## Key elements
- **Props**
  - `items` (required): entries rendered as `menuitem`s, in order.
  - `label` (required): translated menu name, used as tooltip, accessible name and the list's `aria-label`.
  - `icon` (required): activator icon, shown unless `avatar` is set.
  - `description`: folded into the activator's accessible name and shown as a subheader inside the menu.
  - `badge`: count displayed on the activator.
  - `avatar`, `avatarUrl`, `avatarThumbnailUrl`: show the visitor's picture instead of `icon` (account menu only). The URLs are unresolved and only read when `avatar` is set.
  - `dataTest`: forwarded to the activator as `data-test`.
  - `tour`: forwarded to the activator as `data-tour`.
- **`menuOpen`**: ref bound to `v-menu` via `v-model`.
- **`listElement`**: template ref to the `v-list`.
- **`focusFirstItemOnOpen`**: handler for `v-menu`'s `@after-enter`. It follows the WAI-ARIA menu-button pattern and focuses the first `[role="menuitem"]`. It does nothing if the menu has closed or if focus is already inside the list.
- **`#after` slot**: placed at the end of the list, for actions that are not pages (e.g. logout).
- **Template**
  - The `v-menu` opens at `bottom end`.
  - The activator is an `AppNavIconButton` that receives `v-menu`'s activator props.
  - A `badge-label` is generated with `t('navigation.badge-items', badge)`.
  - Each item is a `v-list-item` with `role="menuitem"`, `:to`, an optional icon, a capitalized title and an optional inline `v-badge`.
  - A `v-list-subheader` group heading is shown once above the first item of a run that shares the same `item.group`. It carries `data-test="menu-group"`.

## Relationships
This file has no tracked graph neighbors. Its imports are:
- `AppNavIconButton` is used as the menu activator.
- The `AppNavItem` type describes the entries in `items`.
- `useI18n` from `vue-i18n` supplies badge labels.
- Vuetify components (`v-menu`, `v-list`, `v-list-item`, `v-list-subheader`, `v-badge`) are used in the template.

## Notes
- Arrow-key navigation, opening on ArrowDown, and Escape closing with focus returned to the activator come from Vuetify's `v-menu`. This component adds only the menu semantics and the focus fallback.
- The focus fallback exists because `v-menu`'s own `focusChild()` can run while the opening transition still has the content `visibility: hidden`, which makes `.focus()` silently do nothing.
- The `menuOpen` check stops a very fast close (Escape before the enter transition ends) from pulling focus back into a closing menu.
- The description and group subheaders are `aria-hidden="true"` because a heading is not a permitted child of `role="menu"`. The description is already part of the activator's accessible name, and each item's title already names it.
- Item titles use the `capitalize` class because the dictionary labels are lowercase.
- Items are keyed by `item.name`, so names must be unique.
- Grouping compares each item only with the previous one, so entries of the same group must be adjacent.

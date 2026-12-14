---
source: src/app/components/AppNavPinnedButton.vue
source_sha256: 8d595f7d83acfd2a6e058a55059bdb9a18dbe5c6e6260adc1fed8d8751d53250
context_sha256: e05a3bb2167a38694cb5f7b301fdc18a08c8c99381fca213251da103abcf95ac
generated_at: 2026-12-14T08:01:44.287848+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavPinnedButton.vue

## Purpose
Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus a short live detail text (e.g. a cart total) that is hidden on the narrowest screens. It wraps everything in a tooltip and gives the button a single accessible name covering label, count and detail, so screen-reader users get the same information sighted users see at any width.

## Key elements
- **Props**
  - `label`: translated label; used for the tooltip and as the head of the accessible name.
  - `icon`: a lucide component.
  - `to`: locale-prefixed route destination.
  - `badge?`: count shown on the glyph; zero or absent shows no badge.
  - `badgeLabel?`: the badge's accessible name (e.g. "3 items").
  - `detail?`: live text beside the icon; absent shows the icon alone.
- **`defineOptions({ inheritAttrs: false })`**: non-prop attributes such as `data-test` go to the button, not the tooltip root.
- **`buttonProps(tooltipProps)`**: uses `mergeProps` to combine parent attrs, the tooltip's activator props, and explicit `onFocus`/`onBlur` handlers. Same-named listeners are chained, not replaced.
- **`accessibleName()`**: builds the `aria-label` as `label: badgeLabel, detail`, skipping empty parts (e.g. "Cart: 3 items, €59.97").
- **`touchTarget`**: from `useTouchTarget()`. It sets the button's `min-height` and `min-width` (44px on touch, Vuetify's default size otherwise).
- **Template**: `<v-tooltip>` > `<v-badge>` > `<v-btn :to>` containing the icon and an optional `nav-detail` span.

## Relationships
- `use-focus-tooltip.ts`: `useFocusTooltip()` supplies `tooltipOpen`, `canHover`, `openTooltipOnRealFocus` and `closeTooltip`. These bind to the tooltip's `v-model` and `open-on-hover`, and to the button's focus/blur handlers.

## Notes
- The tooltip sets `:open-on-focus="false"`. Focus opening is handled by the explicit `onFocus`/`onBlur` handlers instead.
- The badge wraps the button rather than sitting inside it, as in `AppNavIconButton`, because a badge nested in a `v-btn` does not show. It is anchored `top start` so it sits over the icon, not the detail text.
- `data-test="nav-badge"` is only set while a badge is visible, so "no badge" can be asserted in tests.
- The detail span and the icon are `aria-hidden`, because the accessible name already carries that information. The detail span is `hidden` below `sm`.
- The tooltip also gets `aria-label` set to `label`.

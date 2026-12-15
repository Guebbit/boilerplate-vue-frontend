---
source: src/app/components/AppNavPinnedButton.vue
source_sha256: 8d595f7d83acfd2a6e058a55059bdb9a18dbe5c6e6260adc1fed8d8751d53250
context_sha256: e05a3bb2167a38694cb5f7b301fdc18a08c8c99381fca213251da103abcf95ac
generated_at: 2026-12-14T09:49:36.197970+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavPinnedButton.vue

## Purpose
Renders a `pinned` navigation entry in the app bar: an icon with an optional count badge, plus an optional short live detail text (e.g. a cart total) that is hidden on the narrowest screens. A single accessible name combines label, badge and detail, so screen-reader users get the same information at every width.

## Key elements
- **Props**: `label` (translated; tooltip text and start of the accessible name), `icon` (a lucide component), `to` (locale-prefixed route), `badge` (count; zero or absent shows no badge), `badgeLabel` (accessible name for the badge, e.g. "3 items"), `detail` (text beside the glyph; absent renders the icon alone).
- **`defineOptions({ inheritAttrs: false })`**: non-prop attributes such as `data-test` go to the button, not the wrapping tooltip.
- **`buttonProps(tooltipProps)`**: uses `mergeProps` to combine the parent's attrs, the tooltip's activator props, and explicit `onFocus`/`onBlur` handlers, so same-named listeners are chained rather than replaced.
- **`accessibleName()`**: builds the `aria-label` as `label: badgeLabel, detail` (e.g. "Cart: 3 items, €59.97"), skipping empty parts.
- **`touchTarget`**: from `useTouchTarget()`, used as `min-height`/`min-width` on the button (44px on touch, Vuetify default otherwise).
- **Template**: `v-tooltip` (bottom) wraps a `v-badge` (top start, `primary`) which wraps a `v-btn` (text variant, `:to="to"`) containing the icon and an optional `nav-detail` span.

## Relationships
- **`use-focus-tooltip.ts`**: supplies `tooltipOpen`, `canHover`, `openTooltipOnRealFocus` and `closeTooltip`. The tooltip is bound to `tooltipOpen`, `open-on-hover` follows `canHover`, `open-on-focus` is disabled, and the focus/blur handlers come from the composable.

## Notes
- The badge must wrap the button. As the template comment notes, nested inside a `v-btn` the count does not show; `AppNavIconButton` does the same.
- The `data-test="nav-badge"` attribute is only set while a badge is shown, so tests can assert that no badge is present.
- The detail span is `aria-hidden` and uses `hidden sm:inline`. Its text is already in the `aria-label`, so it isn't announced twice.
- The tooltip also gets `aria-label` set to `label`.

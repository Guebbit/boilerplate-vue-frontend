---
source: src/app/components/AppNavIconButton.vue
source_sha256: a6b8b41e18323813edb626f74358ccccbc15a203e2126b72de31632ac6a11563
context_sha256: e05a3bb2167a38694cb5f7b301fdc18a08c8c99381fca213251da103abcf95ac
generated_at: 2026-12-14T09:49:10.473382+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavIconButton.vue

## Purpose
An icon-only navigation button (or link) that still has an accessible name. The label is used as both the tooltip text and the `aria-label`, so sighted users who don't recognise the icon and voice-control users (WCAG 2.5.3) see and say the same string. Non-prop attributes fall through to the inner `<v-btn>`, so a parent can use it as a `v-menu` activator.

## Key elements
- **Props**
  - `label` (required): tooltip text and accessible name.
  - `icon` (required): a component, described as a lucide component.
  - `to`: a `RouteLocationRaw`. When set, the button renders as a link.
  - `badge`: a count shown on the icon. Zero or absent renders no badge.
  - `badgeLabel`: the badge's accessible name. Without it, Vuetify announces "Badge".
  - `description`: extra detail appended to the accessible name, e.g. the signed-in email.
  - `avatar`: renders the visitor's picture instead of the icon. Intended only for the account button.
  - `avatarUrl` and `avatarThumbnailUrl`: unresolved image URLs, read only when `avatar` is set.
- `defineOptions({ inheritAttrs: false })`: attributes are applied manually instead of to the root element.
- `attributes` (`useAttrs()`): the parent's non-prop attributes.
- `buttonProps(tooltipProps)`: uses `mergeProps` to combine the parent's attributes, the tooltip's activator props, and `onFocus`/`onBlur` handlers. Same-named listeners are chained rather than replaced.
- `accessibleName()`: returns `label`, or `"label: description"` when a description is given. It is used as the button's `aria-label`.
- **Template**: `<v-tooltip>` wraps a `<v-badge>`, which wraps a `<v-btn icon variant="text">`. The button contains either a `LazyImage` (avatar mode) or the `icon` component at size 20 with `aria-hidden`.

## Relationships
- `use-focus-tooltip.ts`: provides `tooltipOpen`, `canHover`, `openTooltipOnRealFocus` and `closeTooltip`.
  - `tooltipOpen` is bound with `v-model` on the tooltip.
  - `canHover` drives `open-on-hover`.
  - The focus and blur handlers are merged into the button's props.
  - The tooltip sets `open-on-focus` to `false`, so focus-triggered opening is handled entirely by this composable.

## Notes
- The tooltip itself also gets `aria-label`, because Vuetify mounts the `role="tooltip"` container before its text is shown. An unnamed tooltip node is an axe failure.
- The badge is toggled with `model-value` rather than `v-if`. The button stays the same element, so focus and tooltip state survive when the count goes to zero. `data-test="nav-badge"` is set only while the badge is visible.
- In avatar mode the image is rendered with a `LazyImage` component (28×28, `rounded-full`) and `alt=""`, so screen readers don't announce the account twice.
- With `avatar` set and no URL, `LazyImage` shows the shared missing-image placeholder, which signals that no picture is set.

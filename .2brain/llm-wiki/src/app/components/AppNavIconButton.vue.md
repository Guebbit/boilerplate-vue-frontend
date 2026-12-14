---
source: src/app/components/AppNavIconButton.vue
source_sha256: a6b8b41e18323813edb626f74358ccccbc15a203e2126b72de31632ac6a11563
context_sha256: e05a3bb2167a38694cb5f7b301fdc18a08c8c99381fca213251da103abcf95ac
generated_at: 2026-12-14T08:01:17.083893+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/AppNavIconButton.vue

## Purpose
An icon-only navigation button (or link) that still has an accessible name. The label is used both as `aria-label` and as tooltip text, so sighted users who don't recognise the icon and voice-control users see and say the same string (WCAG 2.5.3). It also works as a `v-menu` activator, because undeclared attributes fall through to the inner `<v-btn>`.

## Key elements
- **Props**
  - `label` (required): tooltip text and accessible name.
  - `icon` (required): a lucide component.
  - `to`: when set, the button renders as a router link.
  - `badge`: a count shown on the icon. Zero or absent hides the badge.
  - `badgeLabel`: the badge's accessible name. Without it Vuetify announces "Badge".
  - `description`: extra detail appended to the accessible name as `label: description`. The tooltip stays short.
  - `avatar`, `avatarUrl`, `avatarThumbnailUrl`: render the visitor's picture instead of the icon, via `LazyImage` at 28×28 with `rounded-full`. Intended only for the account button. `avatar` with no URL shows the shared missing-image placeholder.
- `defineOptions({ inheritAttrs: false })`: attributes are merged by hand, not inherited automatically.
- `attributes` (`useAttrs()`): the non-prop attributes passed by the parent.
- `buttonProps(tooltipProps)`: uses `mergeProps` to combine the parent attributes, the tooltip's activator props, and `onFocus`/`onBlur` handlers. Same-named listeners are chained, not replaced.
- `accessibleName()`: returns the label, or `label: description` when a description is given. It feeds the button's `aria-label`.
- **Template**: `<v-tooltip>` wraps a `<v-badge>`, which wraps a `<v-btn icon variant="text">`. The button holds either `LazyImage` (when `avatar`) or the `icon` component at size 20 with `aria-hidden`.

## Relationships
- `use-focus-tooltip.ts`: `useFocusTooltip()` supplies `tooltipOpen` (bound with `v-model` on the tooltip), `canHover` (bound to `:open-on-hover`), and the `openTooltipOnRealFocus` and `closeTooltip` handlers. These are merged into the button's focus and blur listeners. The tooltip has `:open-on-focus="false"`, so focus-driven opening goes through this composable.

## Notes
- The tooltip itself gets `:aria-label="label"`. Vuetify mounts the `role="tooltip"` container before its text is shown, and an unnamed tooltip node fails axe.
- The badge is toggled with `:model-value`, not `v-if`. The button stays the same element, so focus and tooltip state survive when the count changes to or from zero.
- `data-test="nav-badge"` is set only while the badge is shown, which makes "no badge" testable.
- The avatar uses `alt=""`, and the icon uses `aria-hidden`. The button's `aria-label` already carries the full name, so a screen reader doesn't announce it twice.

---
source: src/ui/composables/use-touch-friendly-size.ts
generated_at: 2026-12-14T11:28:18.693512+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-touch-friendly-size.ts

## Purpose
Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger (44px). These composables switch to larger sizes where a tap replaces a mouse click.

## Key elements
- `TOUCH_TARGET_PX` (`44`): the smallest comfortable tap target in px. It is WCAG 2.5.5's AAA target. The AA floor is 24px (2.5.8).
- `useIsTouch()`: returns a `ComputedRef<boolean>` that is true when Vuetify's `mobile` display flag is set (width below `sm`) or the `(pointer: coarse)` media query matches.
- `useTouchFriendlySize()`: returns `'large'` (44px) on touch and `'small'` otherwise. Bind it to `:size` on a row-action `v-btn`.
- `useTouchTarget()`: returns `TOUCH_TARGET_PX` on touch and `undefined` otherwise, so Vuetify's own size applies. Bind it to `:min-height` and `:min-width` for components where a larger `size` would change the look (a wider `large`).
- `useTouchChipSize()`: returns `'x-large'` (44px) on touch and `'small'` otherwise. Bind it to `:size` on a clickable `v-chip`.

## Relationships
- Uses `useDisplay` from `vuetify` for the `mobile` flag.
- Uses a `useMediaQuery` composable (imported from `@/ui/composables/use-media-query.ts`) to track `(pointer: coarse)`. It is not listed as a graph neighbor.
- No graph neighbors are listed, so nothing in the graph is recorded as depending on this file.

## Notes
- Both inputs are needed. Width alone catches phones, and the pointer catches touch tablets or touch laptops wider than `sm`.
- All three sizing composables call `useIsTouch()`, so each call creates its own `useDisplay` and media-query subscription. Call them from component setup.
- A chip has no `min-height` prop, so `useTouchChipSize` uses the size prop. This is why chips get a separate composable from `useTouchTarget`.

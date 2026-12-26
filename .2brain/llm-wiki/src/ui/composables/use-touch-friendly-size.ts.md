---
source: src/ui/composables/use-touch-friendly-size.ts
source_sha256: a6ac96e76b1f22d6989fa65b554d78af98c282c3cd900633d661fd7862a59cba
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:43:56.985974+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-touch-friendly-size.ts

## Purpose
Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger (44px). These composables switch to larger sizes where a tap replaces a mouse click.

## Key elements
- `TOUCH_TARGET_PX` (44): the smallest comfortable tap target, based on WCAG 2.5.5 AAA. The AA floor is 24px (2.5.8).
- `useIsTouch()`: returns a `ComputedRef<boolean>` that is true when Vuetify's `mobile` display flag is set (viewport below `sm`) or the `(pointer: coarse)` media query matches.
- `useTouchFriendlySize()`: returns `'large'` (44px) on touch and `'small'` otherwise. Bind it to `:size` on a row-action `v-btn`.
- `useTouchTarget()`: returns `TOUCH_TARGET_PX` on touch and `undefined` otherwise. Bind it to `:min-height` and `:min-width` for components where a larger `size` would change the look, such as a wider `large`. `undefined` leaves Vuetify's own size in place.
- `useTouchChipSize()`: returns `'x-large'` (44px) on touch and `'small'` otherwise. Bind it to `:size` on a clickable `v-chip`.

## Relationships
- The dependency graph lists no neighbors for this file, so no related files are documented here.
- Its only visible dependencies are `useDisplay` from `vuetify` (for the `mobile` flag) and a `useMediaQuery` composable (used for `(pointer: coarse)`), both imported rather than defined here.

## Notes
- Both inputs are needed. Width catches phones, and the coarse pointer catches touch tablets and touch laptops wider than `sm`.
- A chip has no `min-height` prop, so its size prop is the only route to a tap target. This is why `useTouchChipSize` is separate from `useTouchTarget`.
- All composables are reactive to viewport and pointer changes.

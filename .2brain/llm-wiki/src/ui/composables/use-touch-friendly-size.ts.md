---
source: src/ui/composables/use-touch-friendly-size.ts
source_sha256: a6ac96e76b1f22d6989fa65b554d78af98c282c3cd900633d661fd7862a59cba
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:23:14.199943+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-touch-friendly-size.ts

## Purpose
Centralizes touch-target sizing for Vuetify components. Row-action buttons default to `small` (28px) for desktop density, which is too small for a finger. These composables switch to 44px-class sizes where a tap replaces a mouse click.

## Key elements
- `TOUCH_TARGET_PX` — constant `44`, the smallest comfortable tap target (WCAG 2.5.5 AAA, the project's "comfort tier"). The AA floor is 24px (2.5.8).
- `useIsTouch()` — returns a `ComputedRef<boolean>`. It is true when Vuetify's `mobile` display flag is set (viewport below `sm`) or when the `(pointer: coarse)` media query matches.
- `useTouchFriendlySize()` — returns `'large'` on touch and `'small'` otherwise. Bind it to `:size` on a row-action `v-btn`.
- `useTouchTarget()` — returns `TOUCH_TARGET_PX` on touch and `undefined` otherwise. Bind it to `:min-height` and `:min-width` for components where a larger `size` would change the look.
- `useTouchChipSize()` — returns `'x-large'` on touch and `'small'` otherwise. Bind it to `:size` on a clickable `v-chip`.

## Relationships
- The dependency graph lists no neighbors for this file, so no graph-level interactions are shown.
- Externally, it uses `useDisplay` from `vuetify` for the `mobile` flag and a `useMediaQuery` composable to track `(pointer: coarse)`.

## Notes
- Two inputs are combined because neither is enough alone. Width catches phones, and the coarse pointer catches touch tablets or touch laptops wider than `sm`.
- `v-chip` has no `min-height` prop, so `useTouchChipSize` uses the size prop. That is why it is separate from `useTouchTarget`.
- Returning `undefined` from `useTouchTarget` on non-touch lets Vuetify apply its own sizing.

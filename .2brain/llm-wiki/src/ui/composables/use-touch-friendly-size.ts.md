---
source: src/ui/composables/use-touch-friendly-size.ts
generated_at: 2026-12-14T08:31:05.497032+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-touch-friendly-size.ts

## Purpose
Centralizes touch-target sizing for the UI. Row-action buttons default to Vuetify's `small` size (28px) for desktop density, which is below the 44px a finger needs, so this module swaps to larger sizes wherever a tap replaces a mouse click. "Touch" is detected using two inputs: viewport width (`mobile`, below `sm`) for phones, and the `(pointer: coarse)` media query for touch tablets and touch laptops above that width.

## Key elements
- `TOUCH_TARGET_PX` (`44`): the smallest comfortable tap target in px. It is WCAG 2.5.5's AAA target, which the file calls the "comfort tier". The AA floor is 24px (2.5.8).
- `useIsTouch()`: returns a `ComputedRef<boolean>` that is true when Vuetify's `useDisplay().mobile` is true or the `(pointer: coarse)` query matches. Reactive to both the viewport and the pointer.
- `useTouchFriendlySize()`: returns a computed `'small' | 'large'` (`large` is 44px on touch). Bind it to `:size` on a row-action `v-btn`.
- `useTouchTarget()`: returns a computed `number | undefined`. It is `TOUCH_TARGET_PX` on touch and `undefined` otherwise, so Vuetify's own size applies. Bind it to `:min-height` and `:min-width` for components where a larger `size` would change the look (a wider `large`).
- `useTouchChipSize()`: returns a computed `'small' | 'x-large'` (`x-large` is 44px on touch). Bind it to `:size` on a clickable `v-chip`.

## Relationships
- No graph neighbors are listed for this file. It uses `useDisplay` from `vuetify` and a `useMediaQuery` composable (imported from `@/ui/composables/use-media-query.ts`) for the `(pointer: coarse)` check, but these are imports, not dependency-graph neighbors.
- Consumers are not shown here. Per the doc comments, the intended consumers are row-action `v-btn` and clickable `v-chip` components.

## Notes
- Every composable except `useIsTouch` is built on `useIsTouch`, so they all switch together.
- `useTouchChipSize` uses `size` because a chip has no `min-height` prop. For buttons, `useTouchTarget` is the alternative that avoids a visual size change.
- Call these inside a component `setup` or other Vue setup context, since they use Vuetify's `useDisplay` and a media-query composable.

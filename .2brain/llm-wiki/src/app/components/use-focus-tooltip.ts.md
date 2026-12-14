---
source: src/app/components/use-focus-tooltip.ts
generated_at: 2026-12-14T08:02:19.887236+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-focus-tooltip.ts

## Purpose
A Vue composable that manages the open state of a nav button's tooltip, driven by keyboard focus rather than `v-tooltip`'s built-in `open-on-focus`. It is shared by the icon button and the pinned button, which differ in what they display but not in how their tooltip behaves.

## Key elements
- `useFocusTooltip()`: the composable. Returns a `FocusTooltip` object.
- `FocusTooltip` (interface): the return shape:
  - `tooltipOpen: Ref<boolean>`: bind to the `v-tooltip`'s `v-model`.
  - `canHover: Readonly<Ref<boolean>>`: bind to `open-on-hover`. Comes from `useMediaQuery('(hover: hover)')`.
  - `openTooltipOnRealFocus(event)`: `focus` listener. Opens the tooltip only if the event target is an `Element` matching `:focus-visible`.
  - `closeTooltip()`: `blur` listener. Closes the tooltip in a `setTimeout(…, 0)`.

## Relationships
- `AppNavIconButton.vue` and `AppNavPinnedButton.vue` are the two components this composable is shared between. They bind `tooltipOpen` and `canHover` to their `v-tooltip` and attach the two listeners.
- Also imports `useMediaQuery` from `src/ui/composables/use-media-query.ts` (not a graph neighbor) for hover detection.

## Notes
- **Hover is gated by device capability.** A tap fires compatibility mouse events, so on touch screens a hover-opened tooltip would stick over the menu the tap just opened. Hence `canHover`.
- **Opening skips Vuetify's 50 ms "reopen lock".** It mirrors Vuetify's `:focus-visible` check but not the lock. With the lock, Tab away and Shift+Tab back within that window (routine under e2e CPU contention) would drop the reopen.
- **Closing is deliberately deferred one task.** During a `blur` event `document.activeElement` is the body. If the tooltip closed synchronously, Vuetify's overlay would see the body focused and hand focus back to its activator, which is a keyboard trap where Tab cannot leave the button. One task later, focus is already on its next stop and the overlay leaves it alone. Don't make `closeTooltip` synchronous.

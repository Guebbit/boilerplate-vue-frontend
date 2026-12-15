---
source: src/app/components/use-focus-tooltip.ts
source_sha256: cb87d403c85fa418671a049a26c29bc3a9fda38e9d5715e9069cda439fe43d2d
context_sha256: daf244baab6a3db989b24c19d684c3b9a792d1a7b615976d44fece7de1ff3797
generated_at: 2026-12-14T09:50:13.582450+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-focus-tooltip.ts

## Purpose
A Vue composable that manages the open state of a nav button's tooltip using keyboard focus, instead of `v-tooltip`'s built-in `open-on-focus`. It is shared by the icon button and the pinned button, which differ in content but not in tooltip behavior.

## Key elements
- **`useFocusTooltip()`**: returns a `FocusTooltip` object.
- **`FocusTooltip`** (interface):
  - `tooltipOpen: Ref<boolean>`: bind to the `v-tooltip`'s `v-model`.
  - `canHover: Readonly<Ref<boolean>>`: bind to `open-on-hover`. It comes from `useMediaQuery('(hover: hover)')`.
  - `openTooltipOnRealFocus(event)`: `focus` listener. It sets `tooltipOpen` to `true` only if the event target is an `Element` matching `:focus-visible`.
  - `closeTooltip()`: `blur` listener. It sets `tooltipOpen` to `false` inside a `setTimeout` of 0.

## Relationships
- Used by `AppNavIconButton.vue` and `AppNavPinnedButton.vue`, which share this tooltip behavior.

## Notes
- **Hover only where the device can hover.** A tap fires compatibility mouse events. On a touch screen, a hover-opened tooltip would stay over the menu the tap just opened.
- **The close is deferred on purpose.** During a `blur` event `document.activeElement` is the body. If Vuetify's overlay closes then, it returns focus to its activator, which traps keyboard focus on the button. Closing one task later lets focus reach its next stop first, so the overlay leaves it alone.
- **Opening skips Vuetify's 50 ms "reopen lock".** Its own `open-on-focus` keeps that lock after the last close, and it would drop a Tab-away then Shift+Tab-back that happens inside the window. This is routine under e2e CPU contention. The `:focus-visible` check mirrors Vuetify's own.
- The pending close timeout is not cancelled. The code does nothing to cancel it if focus returns before it fires.

---
source: src/app/components/use-focus-tooltip.ts
source_sha256: cb87d403c85fa418671a049a26c29bc3a9fda38e9d5715e9069cda439fe43d2d
context_sha256: daf244baab6a3db989b24c19d684c3b9a792d1a7b615976d44fece7de1ff3797
generated_at: 2026-12-19T04:30:35.016073+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-focus-tooltip.ts

## Purpose
A composable that drives the open state of a nav button's tooltip from keyboard focus, rather than relying on `v-tooltip`'s own `open-on-focus` wiring. It exists so the icon button and the pinned button can share identical tooltip behavior, even though they differ in what they display.

## Key elements
- **`useFocusTooltip()`**: Returns a `FocusTooltip` object. It holds a private `tooltipOpen` ref, which starts as `false`.
- **`FocusTooltip` (interface)**: The return shape.
  - `tooltipOpen`: `Ref<boolean>`. Bind it to the `v-tooltip`'s `v-model`.
  - `canHover`: A read-only ref from `useMediaQuery('(hover: hover)')`. Bind it to `open-on-hover`.
  - `openTooltipOnRealFocus(event)`: A `focus` listener. It opens the tooltip only if `event.target` is an `Element` that matches `:focus-visible`.
  - `closeTooltip()`: A `blur` listener. It sets `tooltipOpen` to `false` inside `setTimeout(..., 0)`.

## Relationships
- `AppNavIconButton.vue` and `AppNavPinnedButton.vue` are the two components this composable is shared by, per the module docs. They bind its refs and listeners to their `v-tooltip` and activator.

## Notes
- **Hover is gated on device capability.** Touch taps fire compatibility mouse events. A hover-opened tooltip would otherwise stay stuck over the menu the tap just opened.
- **Opening skips Vuetify's 50 ms "reopen lock".** The check mirrors Vuetify's `:focus-visible` test. Vuetify's own wiring would drop a Tab-away then Shift+Tab-back that happens inside that window, which is routine under e2e CPU contention.
- **The deferred close is deliberate.**
  - During a `blur` event, `document.activeElement` is the body.
  - On close, Vuetify's overlay returns focus to its activator when it finds the body focused and the overlay was opened from that activator.
  - A synchronous close therefore pulled focus back to the button, which trapped keyboard users.
  - Deferring by one task lets focus land on its next stop first, so the overlay leaves it alone.
- Do not make `closeTooltip` synchronous.

---
source: src/app/components/use-focus-tooltip.ts
generated_at: 2026-12-15T05:18:13.243244+00:00
model: claude-code:claude-sonnet-5-5
---

# src/app/components/use-focus-tooltip.ts

## Purpose
A Vue composable that manages the open state of a nav button's tooltip using keyboard focus. It replaces `v-tooltip`'s built-in `open-on-focus` wiring. The icon button and the pinned button share it, because they differ only in what they show and not in how the tooltip behaves.

## Key elements
- **`useFocusTooltip()`** returns a `FocusTooltip` object. It takes no arguments.
- **`FocusTooltip`** is the interface of the return value:
  - `tooltipOpen: Ref<boolean>` is the open state. Bind it to the `v-tooltip`'s `v-model`.
  - `canHover: Readonly<Ref<boolean>>` comes from `useMediaQuery('(hover: hover)')`. Bind it to `open-on-hover`.
  - `openTooltipOnRealFocus(event)` is the `focus` listener. It opens the tooltip only if `event.target` is an `Element` that matches `:focus-visible`.
  - `closeTooltip()` is the `blur` listener. It sets `tooltipOpen` to `false` inside a `setTimeout(..., 0)`.

## Relationships
- `AppNavIconButton.vue` and `AppNavPinnedButton.vue` are the two nav buttons this composable is shared by. Each binds `tooltipOpen`, `canHover` and the two listeners to its `v-tooltip`.

## Notes
- **Deferred close is deliberate.** During a `blur` event `document.activeElement` is the body. Vuetify's overlay hands focus back to its activator when it closes in that state. A synchronous close would therefore pull focus back to the button and trap keyboard users. Closing one task later lets focus reach its next stop first. Don't replace the `setTimeout` with a synchronous close.
- **No reopen lock.** Opening copies Vuetify's `:focus-visible` check but skips the 50 ms "reopen lock" that Vuetify's `open-on-focus` keeps after a close. With the lock, Tab away and Shift+Tab back within that window would drop the reopen. This is routine under e2e CPU contention.
- **Hover is limited to hover-capable devices.** A tap fires compatibility mouse events. On a touch screen a hover-opened tooltip would stick over the menu the tap just opened.
- `canHover` is built with `useMediaQuery` from `@/ui/composables/use-media-query.ts`.

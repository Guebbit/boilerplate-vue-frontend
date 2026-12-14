---
source: src/ui/composables/use-return-focus.ts
source_sha256: 7f639687f10b6c31ebd180112453958ed7e302d2f2fc6d4c3bb4d1cb93ec92d5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:30:25.396859+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-return-focus.ts

## Purpose

A Vue composable that restores keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`, where Vuetify has nothing to hand focus back to. Without it, closing such a dialog with Escape drops focus to the page body and the keyboard user restarts from the top of the page.

## Key elements

- `useReturnFocus(isOpen: () => boolean): void` is the only export. `isOpen` is a getter, so it works with a model, a computed or a store flag.
- `opener` is a closure variable holding the element that had focus when the dialog opened.
- `focusedControl()` returns `document.activeElement` if it is an `HTMLElement` other than `body`, otherwise `undefined`.
- Initial check: if `isOpen()` is already true at setup, as with a `v-if` dialog mounted open, `opener` is captured right away. The watcher would never see that open.
- `watch(isOpen, …)`:
  - On open, it records `focusedControl()` as `opener`.
  - On close, it clears `opener`. If the old opener is still connected (`isConnected`), it focuses it on `nextTick` with `preventScroll: true`.
- `onScopeDispose(…)` does the same restore when the scope is destroyed. This covers a `v-if` dialog that is unmounted in the same update that closes it, where the watcher never sees the close.

## Relationships

No graph neighbors. It depends only on Vue's `nextTick`, `onScopeDispose` and `watch`, and it works alongside Vuetify's dialog focus handling, which it does not import.

## Notes

- Nothing is restored if the dialog was opened with nothing focused (for example by a timer or a redirect), or if the opener has left the DOM by close time.
- Timing matters. Vue's default pre-flush `watch` runs before the DOM update, so on open `activeElement` is still the opener because Vuetify hasn't moved focus into the dialog yet. Focus is returned in `nextTick` on close so the closing dialog no longer owns focus.
- Both restore paths clear `opener` before scheduling the focus, so the same element is not refocused twice.
- The `no-floating-promises` ESLint rule is disabled on the `nextTick` calls, with the reason that `nextTick` only rejects if its callback throws and these callbacks cannot.

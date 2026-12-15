---
source: src/ui/composables/use-return-focus.ts
source_sha256: 7f639687f10b6c31ebd180112453958ed7e302d2f2fc6d4c3bb4d1cb93ec92d5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:27:39.116862+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/composables/use-return-focus.ts

## Purpose
A Vue composable that returns keyboard focus to the element that opened a dialog once the dialog closes. It exists for dialogs with no `activator`: Vuetify has no element to hand focus back to, so closing with Escape would drop focus to the page body and send keyboard users back to the top of the page.

## Key elements
- `useReturnFocus(isOpen: () => boolean): void`: the only export. It takes a getter, so it works with a model, a computed or a store flag. It does three things:
  - **Record on open:** a `watch` on `isOpen` stores the currently focused control as the opener when the dialog opens.
  - **Restore on close:** when the dialog closes, it clears the stored opener and focuses it in `nextTick`, using `preventScroll: true`.
  - **Restore on teardown:** an `onScopeDispose` handler does the same restore if the scope is destroyed while an opener is still held.
- `focusedControl()` (internal): returns `document.activeElement` if it is an `HTMLElement` other than `body`. Otherwise it returns `undefined`.

## Relationships
No graph neighbors. The file imports only `nextTick`, `onScopeDispose` and `watch` from `vue`. The header comment refers to Vuetify's focus handling, but nothing is imported from it.

## Notes
- **Initially open:** if the dialog is already open at setup (for example, mounted with `v-if`), the watcher never sees a change. The opener is therefore captured immediately from whatever holds focus during setup.
- **Destroyed on close:** a dialog mounted with `v-if` can be destroyed in the same update that closes it, so the watcher never fires. The scope-dispose handler covers this case.
- **Watcher timing:** the default `watch` flush runs before the DOM update. Vuetify has not yet moved focus into the dialog, so `activeElement` is still the opener. Focus is restored after `nextTick`, so the closing dialog no longer owns focus.
- **No-op cases:** nothing is restored if nothing was focused when the dialog opened (for example, it was opened by a timer or redirect). Nothing is restored either if the opener is no longer connected (`isConnected` is false).
- The `no-floating-promises` ESLint rule is disabled on the `nextTick` calls, with a comment that the promise only rejects if its callback throws and these callbacks cannot.

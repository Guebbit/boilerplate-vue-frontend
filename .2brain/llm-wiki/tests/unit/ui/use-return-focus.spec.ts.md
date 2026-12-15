---
source: tests/unit/ui/use-return-focus.spec.ts
source_sha256: 7eaae2b81103095dab67372053bb53130df6873ca1c62df81fea500b5248576a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:47:55.404594+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-return-focus.spec.ts

## Purpose
Vitest unit tests for the `useReturnFocus` composable (`src/ui/composables/use-return-focus.ts`). They check that a dialog with no activator hands focus back to the control that opened it, and only when that control is still on the page.

## Key elements
- **`focusedButton()`**: test helper. It appends a `<button>` to `document.body`, focuses it, and returns it. The button acts as the dialog's "opener".
- **`settle()`**: test helper. It awaits two consecutive `nextTick()` calls so the composable's watcher and its `nextTick` focus hand-back both finish.
- **`afterEach`**: clears the DOM with `document.body.replaceChildren()`.
- **Test cases**, each calling `useReturnFocus(() => open.value)` inside an `effectScope().run(...)` and toggling a `ref` named `open`:
  - Focus returns to the opener when the dialog closes (`open` goes true, then false).
  - A dialog mounted already open still remembers the opener that held focus at setup.
  - Stopping the scope while the dialog is open still returns focus to the opener.
  - If the opener was removed from the DOM before close, focus stays on `document.body`.
  - If nothing held focus when the dialog opened (a bystander button exists but is not focused), focus stays on `document.body` after close.

## Relationships
The file has no graph neighbors. It imports only `vitest`, `vue` (`effectScope`, `nextTick`, `ref`) and the composable under test, `useReturnFocus`.

## Notes
- Tests simulate Vuetify moving focus into the dialog by calling `document.body.focus()`. No real dialog component is rendered.
- Opener capture timing differs between cases. In most tests the opener is focused before `open` becomes true. In the "already open" case it is focused before the composable runs. In the "destroyed while open" case it is focused after the composable is set up but before `open` flips.
- Because the composable runs in a bare `effectScope`, not a component, the destroy case uses `scope.stop()`.

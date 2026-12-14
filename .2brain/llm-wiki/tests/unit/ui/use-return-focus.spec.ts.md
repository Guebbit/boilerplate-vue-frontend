---
source: tests/unit/ui/use-return-focus.spec.ts
source_sha256: 7eaae2b81103095dab67372053bb53130df6873ca1c62df81fea500b5248576a
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:31:25.893250+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-return-focus.spec.ts

## Purpose
Vitest unit tests for the `useReturnFocus` composable (`src/ui/composables/use-return-focus.ts`). They verify that a dialog without an activator hands focus back to the control that opened it, and only when that control is still on the page.

## Key elements
- `focusedButton()` — helper that appends a `<button>` to `document.body`, focuses it, and returns it (the stand-in "opener").
- `settle()` — helper that awaits two `nextTick()` calls, so both the composable's watcher and its `nextTick` focus hand-back have run.
- `afterEach` — clears the DOM with `document.body.replaceChildren()`.
- Each test creates a `ref(false)` and runs `useReturnFocus(() => open.value)` inside an `effectScope()`. Focus is moved with `document.body.focus()` to simulate Vuetify moving focus into the dialog.
- Test cases:
  - Focus returns to the opener when the dialog closes.
  - A dialog mounted already open still remembers the opener.
  - Focus is handed back when the scope is stopped (dialog destroyed) while open.
  - Focus is left alone (stays on `document.body`) if the opener was removed from the page.
  - Nothing is handed back if nothing held focus when the dialog opened (a button that was never focused is not restored).

## Relationships
The file has no graph neighbors. It imports only `useReturnFocus` from the composable under test, plus `vitest` and `vue` (`effectScope`, `nextTick`, `ref`).

## Notes
- The tests depend on a DOM environment, since they use `document` and real focus behavior.
- Timing matters: assertions only run after `settle()`, because the composable defers the hand-back to `nextTick`.
- The test comments refer to Vuetify as the thing that moves focus into the dialog, but Vuetify is not imported. The tests only simulate it.

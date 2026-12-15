---
source: tests/unit/app/use-focus-tooltip.spec.ts
source_sha256: dbbe6baec46acb4b87904ae7a9b9f5222c1aa6c7a833a8b89f64dd1f457095f5
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-14T12:14:24.313021+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/use-focus-tooltip.spec.ts

## Purpose
Unit tests for the `useFocusTooltip` composable (`src/app/components/use-focus-tooltip.ts`). They pin down its contract: a nav tooltip opens on keyboard focus only, and closes one task *after* the blur rather than inside it. Closing inside the blur would make Vuetify hand focus back to the button, so Tab could not leave the top bar.

## Key elements
- `focusEvent(focusVisible)`: test helper that builds a `FocusEvent` stub. Its target is a real `<button>` whose `matches` is spied on so that only `:focus-visible` returns the given value.
- `beforeEach` / `afterEach`: switch to fake timers and back to real timers.
- Test cases:
  - Opens on a keyboard focus (`:focus-visible` true) and stays shut on a pointer focus.
  - Stays shut when the focus target is `document`, which has no `matches`.
  - `closeTooltip()` leaves `tooltipOpen` true until the timers run (`vi.runAllTimers()`), then sets it false.
  - `canHover` is true only when `matchMedia('(hover: hover)')` matches. The test stubs `matchMedia` globally with a stub that has no-op `addEventListener` and `removeEventListener`. It checks both the true and false outcomes, then calls `vi.unstubAllGlobals()`.

## Relationships
- Tests `useFocusTooltip` and uses its returned `tooltipOpen`, `openTooltipOnRealFocus`, `closeTooltip` and `canHover`.
- Uses `asStub` from `tests/support/stub.ts` to build partial `FocusEvent` and `MediaQueryList` objects without full implementations.

## Notes
- The deferred close is verified with Vitest fake timers, so the "one task after blur" behavior is asserted with `vi.runAllTimers()` and not with real waiting.
- `vi.unstubAllGlobals()` runs at the end of the test body, not in `afterEach`. If an assertion in the `matchMedia` test fails first, the stub is not cleaned up.

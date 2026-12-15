---
source: tests/unit/app/use-focus-tooltip.spec.ts
source_sha256: dbbe6baec46acb4b87904ae7a9b9f5222c1aa6c7a833a8b89f64dd1f457095f5
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-15T05:30:09.582142+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/use-focus-tooltip.spec.ts

## Purpose
Unit tests for the `useFocusTooltip` composable (`src/app/components/use-focus-tooltip.ts`). They pin down the behavior of a nav tooltip that opens on keyboard focus only and closes one task after the blur, not inside it. Closing inside the blur would make Vuetify hand focus back to the button, and Tab could not leave the top bar.

## Key elements
- `focusEvent(focusVisible)`: test helper that builds a stubbed `FocusEvent`. Its target is a real `<button>` whose `matches` is mocked to report `:focus-visible` as the given boolean.
- `beforeEach` / `afterEach`: switch to fake timers (`vi.useFakeTimers`) and back to real timers.
- Test cases:
  - Opens on a keyboard focus (`:focus-visible`) and stays shut on a pointer focus.
  - Stays shut when the focus target is not an element, such as `document`, which has no `matches`.
  - `closeTooltip()` leaves `tooltipOpen` true at first. It becomes false only after `vi.runAllTimers()`.
  - `canHover` is true only when `matchMedia('(hover: hover)')` matches. The test stubs `matchMedia` globally for both the true and false cases, then calls `vi.unstubAllGlobals()`.

## Relationships
- Tests `useFocusTooltip` from the composable module above, using the returned `tooltipOpen`, `openTooltipOnRealFocus`, `closeTooltip` and `canHover`.
- Imports `asStub` from `tests/support/stub.ts` to build partial `FocusEvent` and `MediaQueryList` objects without full DOM implementations.

## Notes
- Deferred closing is tested with fake timers. The test asserts the tooltip is still open right after `closeTooltip()`.
- The stubbed `MediaQueryList` objects only provide `matches`, `addEventListener` and `removeEventListener`, so the composable is evidently expected to use only those.
- `vi.unstubAllGlobals()` runs at the end of the hover test body, not in `afterEach`. If an assertion fails first, the `matchMedia` stub stays in place.

---
source: tests/unit/app/use-focus-tooltip.spec.ts
generated_at: 2026-12-14T08:59:50.168776+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/use-focus-tooltip.spec.ts

## Purpose
Vitest unit tests for the `useFocusTooltip` composable (`src/app/components/use-focus-tooltip.ts`). They pin down the behavior of a nav tooltip that opens only on keyboard focus and closes one task after the blur, never inside it. Closing inside the blur would make Vuetify return focus to the button, and Tab could not leave the top bar.

## Key elements
- `focusEvent(focusVisible)`: helper that builds a stubbed `FocusEvent` whose target is a real `<button>`. Its `matches` is spied so only `:focus-visible` returns the given value.
- Test "opens on a keyboard focus and stays shut on a pointer focus": `openTooltipOnRealFocus` sets `tooltipOpen` to true only when the target matches `:focus-visible`.
- Test "stays shut when the focus target is not an element": a `document` target (no `matches`) leaves `tooltipOpen` false.
- Test "closes after the blur has finished, not during it": after `closeTooltip()`, `tooltipOpen` is still true until `vi.runAllTimers()` runs, then false.
- Test "lets hover open the tooltip only where the device can hover": `canHover` is true when `matchMedia('(hover: hover)')` matches and false when nothing matches.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial `FocusEvent` and `MediaQueryList` objects without full implementations.
- Tests the `useFocusTooltip` composable, imported through the `@/app/components/use-focus-tooltip.ts` alias. It uses the returned `tooltipOpen`, `openTooltipOnRealFocus`, `closeTooltip` and `canHover`.

## Notes
- Fake timers are enabled in `beforeEach` and restored in `afterEach`, which makes the deferred close deterministic.
- The hover test replaces `matchMedia` with `vi.stubGlobal`. The stubs provide no-op `addEventListener` and `removeEventListener`. `vi.unstubAllGlobals()` is called at the end of the test, not in `afterEach`, so a failed assertion would leave the stub in place.

---
source: tests/unit/ui/use-media-query.spec.ts
source_sha256: 851f410fca545019745e64e6ebf981418913b89207b36826adb5b6c35d08a4de
context_sha256: 1ad96d52e3a01a910e4edbfe98e984fb048a330d8a0596feff33eb2a6c8eb161
generated_at: 2026-12-25T00:03:03.131513+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-media-query.spec.ts

## Purpose
Vitest unit tests for the `useMediaQuery` composable (`src/ui/composables/use-media-query.ts`), a ref that tracks a CSS media query and releases its listener when its Vue effect scope stops.

## Key elements
- `fakeList(initial)` — test helper that builds a controllable fake `MediaQueryList`. It returns:
  - `list`: the stub, which has `matches`, `addEventListener` and `removeEventListener`.
  - `listeners`: a `Set` of the registered listeners.
  - `fire(matches)`: calls every registered listener with a stub event carrying the new `matches` value.
- Test: starts at the current answer and follows a change. The ref's initial value matches the list's `matches`, and it updates after `fire(true)`.
- Test: asks the browser for the query it was given. `matchMedia` is called with `'(pointer: coarse)'`.
- Test: removes its listener when the scope stops. Inside an `effectScope`, one listener is registered. After `scope.stop()`, none remain.

## Relationships
- `tests/support/stub.ts` — supplies `asStub`, which casts partial objects to `MediaQueryList` and `MediaQueryListEvent`.
- `tests/support/unit/expect-warning.ts` — a graph neighbor, but this file doesn't import or use it.

## Notes
- `window.matchMedia` is replaced per test with `vi.stubGlobal('matchMedia', ...)`. This file does not restore the stubs. Whether they are reset depends on the Vitest config, which isn't visible here.
- The fake records only listeners and doesn't check the event type string passed to `addEventListener` or `removeEventListener`.

---
source: tests/unit/ui/use-media-query.spec.ts
generated_at: 2026-12-19T06:49:16.333732+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-media-query.spec.ts

## Purpose
Vitest unit tests for the `useMediaQuery` composable (imported from `@/ui/composables/use-media-query.ts`). They check that it returns a ref that tracks a media query and stops listening when its Vue effect scope is stopped.

## Key elements
- `fakeList(initial)`: test helper that builds a controllable `MediaQueryList` stub. It keeps a `Set` of registered listeners, and `addEventListener` and `removeEventListener` add to and delete from that set. It returns `{ list, listeners, fire }`. `fire(matches)` calls every registered listener with a stub `MediaQueryListEvent`.
- Test "starts at the current answer and follows a change": stubs global `matchMedia` and checks the ref starts at the initial `matches` value. After `fire(true)`, it checks the ref is `true`.
- Test "asks the browser for the query it was given": checks `matchMedia` is called with `'(pointer: coarse)'`.
- Test "removes its listener when the scope stops": runs the composable inside an `effectScope`. It checks that one listener is registered, then that `scope.stop()` leaves none.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which casts the partial `MediaQueryList` and `MediaQueryListEvent` objects to their full types.
- `tests/support/unit/expect-warning.ts`: a graph neighbor, but this file doesn't import or use it.

## Notes
- `matchMedia` is replaced per test with `vi.stubGlobal`. Nothing in this file restores it, so any unstubbing would have to come from Vitest config or other setup.

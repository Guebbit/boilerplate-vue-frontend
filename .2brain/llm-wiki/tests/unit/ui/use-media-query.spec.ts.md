---
source: tests/unit/ui/use-media-query.spec.ts
generated_at: 2026-12-14T12:47:43.527517+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-media-query.spec.ts

## Purpose
Unit tests for the `useMediaQuery` composable (`src/ui/composables/use-media-query.ts`). It is a ref that follows a media query and releases its listener when its Vue effect scope stops. The tests use a fake, controllable `MediaQueryList` so no real browser media-query behavior is needed.

## Key elements
- `fakeList(initial)`: test helper that builds a stubbed `MediaQueryList` with the given initial `matches`. It returns:
  - `list`: the stub.
  - `listeners`: the set of registered listeners. `addEventListener` and `removeEventListener` add to and delete from it.
  - `fire(matches)`: calls every registered listener with a stubbed `MediaQueryListEvent` carrying `matches`.
- Test `starts at the current answer and follows a change`: the ref starts at the initial `matches` (`false`) and becomes `true` after `fire(true)`.
- Test `asks the browser for the query it was given`: `matchMedia` is called with `'(pointer: coarse)'`.
- Test `removes its listener when the scope stops`: the composable runs inside an `effectScope`. One listener is registered, and after `scope.stop()` none remain.

## Relationships
- `tests/support/stub.ts`: supplies `asStub`, which casts the partial objects to `MediaQueryList` and `MediaQueryListEvent`.
- `tests/support/unit/expect-warning.ts`: listed as a graph neighbor, but this file does not import or use it.
- Under test: `useMediaQuery`, imported via the `@/ui/composables/use-media-query.ts` alias.

## Notes
- `matchMedia` is replaced per test with `vi.stubGlobal`. This file has no `vi.unstubAllGlobals()` call or other restore step, so any cleanup would have to come from Vitest config.
- The fake list only handles `addEventListener` and `removeEventListener`. The `type` argument is ignored, so the tests do not check that the `'change'` event is the one subscribed to.

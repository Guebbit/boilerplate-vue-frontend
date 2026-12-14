---
source: tests/unit/ui/use-media-query.spec.ts
source_sha256: 851f410fca545019745e64e6ebf981418913b89207b36826adb5b6c35d08a4de
context_sha256: 1ad96d52e3a01a910e4edbfe98e984fb048a330d8a0596feff33eb2a6c8eb161
generated_at: 2026-12-14T09:31:16.845398+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/use-media-query.spec.ts

## Purpose
Unit tests for the `useMediaQuery` composable (`src/ui/composables/use-media-query.ts`), which exposes a ref that tracks a CSS media query and releases its listener when the owning Vue effect scope stops.

## Key elements
- `fakeList(initial)` — test helper building a controllable `MediaQueryList` stub. It keeps a `Set` of listeners, implements `addEventListener`/`removeEventListener` against that set, and returns `{ list, listeners, fire }`. `fire(matches)` calls every registered listener with a stubbed `MediaQueryListEvent`.
- Test "starts at the current answer and follows a change" — the ref starts with the list's initial `matches` (`false`) and becomes `true` after `fire(true)`.
- Test "asks the browser for the query it was given" — checks that `matchMedia` is called with `'(pointer: coarse)'`.
- Test "removes its listener when the scope stops" — runs `useMediaQuery` inside an `effectScope`, expects one registered listener, then expects zero after `scope.stop()`.

## Relationships
- `tests/support/stub.ts` — supplies `asStub`, used to cast partial objects to `MediaQueryList` and `MediaQueryListEvent`.
- `tests/support/unit/expect-warning.ts` — a graph neighbor, but this file does not import or use it.

## Notes
- `matchMedia` is replaced per test with `vi.stubGlobal`. The file never calls `vi.unstubAllGlobals`, so cleanup would have to come from Vitest configuration (for example `unstubGlobals`), which is not visible here.
- The fake list only handles `addEventListener`/`removeEventListener`. It does not model the `type` argument, so the tests do not check which event name is used.

---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
generated_at: 2026-12-15T05:36:17.321599+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight`, a guard that drops a second call (for example, a second button press) while the first call is still running. The tests pin down three behaviors: dropping, recovery after settling, and freeing the guard when there was nothing to run.

## Key elements
- `noop`: a placeholder `() => undefined`. It is the initial value of the `finish` release callback, which the first test replaces once the action starts.
- Test 1, "drops a call made while the first is unsettled":
  - It wraps an action that returns a manually resolved promise.
  - While the first call is pending, a second call returns `undefined`.
  - After the release, the first call resolves with the argument it was given (`'a'`).
  - The action runs exactly once, so arguments pass through to the action.
- Test 2, "lets the next call through once the first settled, even when it failed":
  - The first call rejects with `'boom'`.
  - The next call is allowed through and resolves `'ok'`.
- Test 3, "frees the guard when the action had nothing to run":
  - The action returns `undefined` instead of a promise on its first call.
  - The guarded call returns `undefined`.
  - The next call runs and resolves `'ran'`.

## Relationships
- It has no graph neighbors.
- Its only dependency is the unit under test, `singleFlight`, imported from `@/infrastructure/utils/single-flight.ts`. That is a code import, not a graph neighbor.

## Notes
- `singleFlight` is expected to return `undefined` for dropped calls and otherwise return the action's promise. Callers therefore need to handle an `undefined` result.
- The guard is released on both rejection and a synchronous `undefined` return, not only on successful resolution.

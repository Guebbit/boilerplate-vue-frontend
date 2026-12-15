---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
generated_at: 2026-12-14T12:25:40.468406+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight`, a guard that wraps an action so a second call made while the first is still running is dropped. The tests pin down the guard's behavior: dropping overlapping calls, releasing after success or failure, and releasing when the action had nothing to run.

## Key elements
- **`noop`**: placeholder `() => undefined` that initializes the `finish` variable. The first test replaces it once the action starts.
- **Test: drops an overlapping call and passes arguments through**
  - The wrapped action returns a promise that stays pending until the test calls `finish()`.
  - The first call `guarded('a')` resolves to `'a'`, so arguments reach the action.
  - A second call `guarded('b')` made while the first is pending returns `undefined`.
  - The action is called exactly once.
- **Test: releases after the first call settles, even on failure**
  - The first call rejects with `'boom'`.
  - The next call is allowed through and resolves to `'ok'`.
- **Test: frees the guard when the action had nothing to run**
  - The action returns `undefined` on the first call, so `guarded()` returns `undefined`.
  - The next call runs and resolves to `'ran'`.

## Relationships
No graph neighbors were listed for this file. It imports `singleFlight` from `@/infrastructure/utils/single-flight.ts`, the only unit under test, and uses `vitest` (`describe`, `expect`, `it`, `vi`) for the test structure and mock actions.

## Notes
- The guarded function returns the action's promise for an accepted call. It returns `undefined` for a dropped call, and also when the action itself returns `undefined`.
- The action's return type can be `Promise<T> | undefined`, as in the third test.
- Failure and "nothing to run" must both release the guard, so a rejected or empty call can't block later presses.

---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
generated_at: 2026-12-19T04:43:49.057145+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight` (imported via the `@/infrastructure/utils/single-flight.ts` alias). The helper wraps an action so that a second call made while the first is still running is dropped. These tests pin down that behavior, including how the guard is released.

## Key elements
- `noop`: a placeholder `() => undefined`. The first test replaces it with the real promise-resolver once the action starts.
- Test 1, "drops a call made while the first is unsettled":
  - A second call while the first promise is pending returns `undefined`.
  - Arguments pass through to the action: `guarded('a')` resolves to `'a'`.
  - The action runs only once.
- Test 2, "lets the next call through once the first settled, even when it failed":
  - A first call that rejects (`'boom'`) still releases the guard.
  - The next call runs and resolves to `'ok'`.
- Test 3, "frees the guard when the action had nothing to run":
  - If the action returns `undefined` instead of a promise, the wrapped call returns `undefined`.
  - The guard is not left held, so the next call runs and resolves to `'ran'`.

## Relationships
No graph neighbors. The file imports `singleFlight` through the `@/` path alias and uses `vitest` (`describe`, `expect`, `it`, `vi`).

## Notes
- The tests use manually controlled promises (`finish`) rather than timers. The "in flight" window is exactly the period before `finish()` is called.
- The action may return `Promise<T> | undefined`. The third test covers the `undefined` case.

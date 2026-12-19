---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
generated_at: 2026-12-19T06:41:11.629855+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight`, imported via the `@/infrastructure/utils/single-flight.ts` path alias. The tests pin down its guard behavior: while a call is still running, further calls are dropped (the "second press" case).

## Key elements
- `noop`: a placeholder function that gives the `finish` variable an initial value. The first test replaces it once the action starts.
- Test 1, "drops a call made while the first is unsettled…":
  - The wrapped action returns a promise that stays pending until the test calls `finish()`.
  - A second call made in the meantime returns `undefined`.
  - The first call still resolves with its own argument (`'a'`).
  - The action runs exactly once.
- Test 2, "lets the next call through once the first settled, even when it failed": the first call rejects with `boom` and the next call resolves with `'ok'`. So a rejection releases the guard.
- Test 3, "frees the guard when the action had nothing to run": the action returns `undefined` on its first call, and `guarded()` returns `undefined`. The next call then runs and resolves with `'ran'`.

## Relationships
The file imports only `singleFlight` from the module under test (the `@/infrastructure/utils/single-flight.ts` alias path) and `describe`, `expect`, `it` and `vi` from `vitest`. It has no other graph neighbors.

## Notes
- The wrapped action may return a promise or `undefined`, as the third test's `Promise<string> | undefined` typing shows.
- Dropped calls return `undefined`, not a rejected or shared promise.
- Arguments are passed through to the action.

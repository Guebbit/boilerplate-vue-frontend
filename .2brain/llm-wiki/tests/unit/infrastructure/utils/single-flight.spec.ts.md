---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
source_sha256: 2055cd10c2792a48ac0b7f7f6709b9c915a8dc0bf82fcb5b9ea6b50c59e3df77
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T04:26:35.748734+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight`, a guard that drops a call made while a previous call is still running (described in the file as "the second press while the first is still running is dropped").

## Key elements
- `noop`: placeholder initial value for the `finish` release, replaced once the test's action starts.
- Test "drops a call made while the first is unsettled, and passes the arguments through": wraps a promise-returning action, calls `guarded('a')`, then checks `guarded('b')` returns `undefined`. After the first promise resolves, it asserts the result is `'a'` and the action ran only once.
- Test "lets the next call through once the first settled, even when it failed": the first call rejects with `boom`, and the next call still runs and resolves `'ok'`.
- Test "frees the guard when the action had nothing to run": the action returns `undefined` on its first call, so `guarded()` returns `undefined`. The next call then runs and resolves `'ran'`.

## Relationships
This file has no graph neighbors and does not interact with other files in the dependency graph.

## Notes
- The tests show that `singleFlight` wraps an action that returns a promise or `undefined`. It returns the action's promise, or `undefined` when the call is dropped.
- The guard is released when the promise settles, whether it resolves or rejects. It is also released when the action returns `undefined`.

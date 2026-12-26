---
source: tests/unit/infrastructure/utils/single-flight.spec.ts
source_sha256: 2055cd10c2792a48ac0b7f7f6709b9c915a8dc0bf82fcb5b9ea6b50c59e3df77
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:57:14.399875+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight`, a guard that drops a second call while the first is still running (the "second press" case). The spec fixes the guard's behavior: concurrent calls are dropped, and the guard is released once the action settles or has nothing to run.

## Key elements
- `noop`: a placeholder `() => undefined`. It is the initial value of `finish`, which the first test replaces once the action starts.
- Test 1, drops a concurrent call and passes arguments through:
  - The wrapped action returns a promise that stays pending until `finish()` is called.
  - While the first call is pending, `guarded('b')` returns `undefined`.
  - The first call resolves to `'a'`, and the action is called exactly once.
- Test 2, releases the guard after a failure:
  - The first call rejects with `'boom'`.
  - The next call is allowed and resolves to `'ok'`.
- Test 3, releases the guard when the action returns `undefined` (nothing to run):
  - The first call returns `undefined`.
  - The next call is not blocked and resolves to `'ran'`.

## Relationships
The graph lists no neighbors for this file. In the code it imports `singleFlight` (the unit under test) from `@/infrastructure/utils/single-flight.ts` and `describe`, `it`, `expect` and `vi` from `vitest`.

## Notes
- A dropped call returns `undefined` rather than a promise. An action may also return `undefined` to signal "nothing to run", so callers must handle an `undefined` result.
- Only a rejection and an `undefined` return are tested as release paths. Promise-returning actions that resolve are covered implicitly by the other tests.

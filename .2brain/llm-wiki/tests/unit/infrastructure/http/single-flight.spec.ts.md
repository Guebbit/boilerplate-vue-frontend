---
source: tests/unit/infrastructure/http/single-flight.spec.ts
generated_at: 2026-12-19T04:42:16.841133+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Unit tests for `singleFlight()`, imported through the `@/infrastructure/http/single-flight.ts` alias. They verify that concurrent callers share one in-flight promise and that a call made after the previous one settles starts a new attempt. The module doc says the session credential's `onUnauthorized` and a step-up flow rely on this behavior to de-duplicate recovery from a 401.

## Key elements
- **Overlapping callers share one promise**: calls `wrapped()` twice without awaiting. It asserts the `start` mock ran once and both callers resolved to `'ok'`.
- **New attempt after settling**: awaits one call, then calls again. It asserts `start` ran twice.
- **New attempt after rejection**: the first attempt rejects with `Error('nope')` and the second resolves `'ok'`. It asserts the first call rejects, the next call succeeds, and `start` ran twice, so a failure does not wedge the wrapper.

## Relationships
- No graph neighbors are recorded for this file.
- It imports only `singleFlight` (the unit under test) and `describe`/`expect`/`it`/`vi` from `vitest`.
- The module doc names the session credential's `onUnauthorized` and a step-up flow as consumers of this behavior. The file doesn't import or exercise either of them.

## Notes
- Tests return promises rather than using `async`/`await`.
- The tests never check that both overlapping callers get the same promise object. They check only that `start` ran once and that both results match.
- The rejection test doesn't cover concurrent callers sharing a rejected attempt.

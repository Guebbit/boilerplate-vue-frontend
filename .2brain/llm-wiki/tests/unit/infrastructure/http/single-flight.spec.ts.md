---
source: tests/unit/infrastructure/http/single-flight.spec.ts
source_sha256: 401bded65376e8f25958121436d6ff87a66845d3f3f038b165334711b1c5d032
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:55:01.306336+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight()`. They check that concurrent callers share one in-flight promise and that a call made after the first settles starts a new attempt. The module doc says the session credential's `onUnauthorized` and `step-up.ts` both depend on this behavior to de-duplicate a 401's recovery.

## Key elements
- **Overlapping callers share one promise**: wraps a `vi.fn` that returns a resolved promise and calls the wrapper twice before either settles. It asserts `start` was called once and both callers get `'ok'`.
- **New attempt after settle**: awaits one call, then calls again. It asserts `start` ran twice.
- **New attempt after rejection**: the first attempt rejects with `Error('nope')` and the second resolves `'ok'`. It asserts the first call rejects, the next call succeeds, and `start` ran twice. A rejection therefore doesn't leave the wrapper stuck.

## Relationships
- This file has no graph neighbors. It is a standalone spec, and the only unit it exercises is `singleFlight()`, imported through the `@/infrastructure/http/single-flight.ts` path alias.

## Notes
- The tests chain `.then()` and return promises rather than using `async`/`await`.
- The `singleFlight` wrapper is called with no arguments in every test. The spec doesn't cover argument handling.

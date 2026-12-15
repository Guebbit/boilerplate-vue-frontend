---
source: tests/unit/infrastructure/http/single-flight.spec.ts
generated_at: 2026-12-15T05:33:34.856423+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Unit tests for `singleFlight()`, the module under test, imported through the `@/infrastructure/http/single-flight.ts` alias. They check that overlapping callers share one in-flight promise and that a call made after that promise settles starts a new attempt. The module doc says the session credential's `onUnauthorized` and a `step-up` module both depend on this behavior to de-duplicate recovery from a 401.

## Key elements
- **Test: shares one in-flight promise.** Calls the wrapped function twice without awaiting. It asserts the underlying `start` mock ran once and that both callers resolve to `'ok'`.
- **Test: new attempt after settle.** Awaits one call, then calls again. It asserts `start` ran twice.
- **Test: new attempt after failure.** The first attempt rejects with `Error('nope')` and the second resolves `'ok'`. It asserts the first call rejects, the next call succeeds, and `start` ran twice, so a rejection doesn't leave the wrapper stuck.

## Relationships
- The file has no graph neighbors. Its only imports are `singleFlight` (the module under test, via the `@/` alias) and `describe`, `expect`, `it` and `vi` from `vitest`.
- The module doc names the session credential's `onUnauthorized` and a `step-up` module as consumers of the tested behavior. This file does not import them.

## Notes
- The tests return promises, using `.then` chains, instead of using `async`/`await`.
- The overlap test checks `toHaveBeenCalledTimes(1)` synchronously, right after the two calls and before either promise settles.

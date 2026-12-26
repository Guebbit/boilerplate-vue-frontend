---
source: tests/unit/infrastructure/http/single-flight.spec.ts
source_sha256: 401bded65376e8f25958121436d6ff87a66845d3f3f038b165334711b1c5d032
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:29:44.386286+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight()`, the module under test imported via the `@/infrastructure/http/single-flight.ts` alias. They check that overlapping callers share one in-flight promise and that a call made after the previous attempt settles starts a new one. The file's doc comment says the session credential's `onUnauthorized` and a `step-up` module rely on this behavior to de-duplicate recovery from a 401.

## Key elements
- **`shares one in-flight promise between callers that overlap`**: Calls the wrapped function twice without awaiting. Asserts `start` ran once and both callers resolved to `'ok'`.
- **`starts a genuinely new attempt once the previous one has settled`**: Awaits one call, then makes a second. Asserts `start` ran twice.
- **`starts a new attempt after a failed one`**: The first attempt rejects with `Error('nope')`. Asserts the rejection, then that a later call succeeds with `'ok'` and that `attempt` is 2. This shows a rejection doesn't leave the wrapper stuck.

## Relationships
- The graph lists no neighbors for this file.
- It imports `singleFlight` from the aliased path above, and `describe`/`expect`/`it`/`vi` from `vitest`.
- The doc comment names `onUnauthorized` and `step-up` as consumers of the behavior, but this file doesn't import them.

## Notes
- The tests return promises instead of using `async`/`await`.
- The second test wraps its body in `Promise.resolve().then(...)`.
- The tests don't cover argument passing to `start`.

---
source: tests/unit/infrastructure/http/single-flight.spec.ts
generated_at: 2026-12-14T09:05:59.228994+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight()` (from `src/infrastructure/http/single-flight.ts`, imported via the `@/infrastructure/http/single-flight.ts` alias). They verify that overlapping callers share one in-flight promise and that a call made after settlement starts a new attempt. The module doc says the session credential's `onUnauthorized` and a `step-up` module rely on this behavior to de-duplicate recovery from a 401.

## Key elements
- **`describe('singleFlight')`** contains three tests:
  - **Overlapping callers:** calls the wrapped function twice before the first settles. The underlying `start` mock runs once, and both callers resolve to `'ok'`.
  - **After settlement:** awaits one call, then calls again. `start` has run twice, so the second call is a new attempt.
  - **After rejection:** the first attempt rejects with `Error('nope')` and the next call succeeds with `'ok'`. A failed attempt does not leave the wrapper stuck, and `start` ran twice in total.

## Relationships
- Imports and exercises only `singleFlight`, from the module described above.
- The header comment names two consumers of that behavior: the session credential's `onUnauthorized` and a `step-up` module. The tests do not import or exercise either.

## Notes
- The tests return promises instead of using `async`/`await`, so the chains must be returned for Vitest to wait on them.
- Call counts are checked with `vi.fn` on the `start` function. The failure test counts attempts with a manual counter.

---
source: tests/unit/infrastructure/http/single-flight.spec.ts
generated_at: 2026-12-19T06:39:01.407615+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Vitest unit tests for `singleFlight()`. They check that concurrent callers share one in-flight promise and that a call made after settlement starts a new attempt. According to the file's header comment, the session credential's `onUnauthorized` and `step-up.ts` both rely on this behavior to de-duplicate recovery from a 401.

## Key elements
- **`singleFlight` test suite** with three cases:
  - **Overlapping callers share one promise:** `start` is called once for two simultaneous calls, and both callers resolve to `'ok'`.
  - **New attempt after settlement:** after a successful call resolves, a second call invokes `start` again (2 calls in total).
  - **New attempt after failure:** the first attempt rejects with `Error('nope')`, and a later call starts a fresh attempt that resolves to `'ok'`. A rejection does not leave the wrapper stuck.

## Relationships
- This file has no graph neighbors. It imports `singleFlight` from `@/infrastructure/http/single-flight.ts` (the module under test) and otherwise depends only on `vitest`.
- The header comment mentions the session credential's `onUnauthorized` and `step-up.ts` as consumers of this behavior. The file doesn't import them.

## Notes
- The tests return promises instead of using `async/await`.
- The tests use `vi.fn` for the `start` function and count its calls to detect sharing.

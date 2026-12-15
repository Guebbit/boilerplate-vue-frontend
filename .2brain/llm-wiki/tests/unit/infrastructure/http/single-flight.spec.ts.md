---
source: tests/unit/infrastructure/http/single-flight.spec.ts
generated_at: 2026-12-14T12:21:14.658469+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/single-flight.spec.ts

## Purpose
Unit tests for `singleFlight()`. They verify that overlapping callers share one in-flight promise, and that a new call after settlement starts a fresh attempt. The module docstring says the session credential's `onUnauthorized` and `step-up.ts` both depend on this to de-duplicate 401 recovery.

## Key elements
- **`shares one in-flight promise between callers that overlap`**: calls the wrapped function twice before the first settles. It expects `start` to have run once and both callers to resolve to `'ok'`.
- **`starts a genuinely new attempt once the previous one has settled`**: awaits one call, then makes a second. It expects `start` to have been called twice.
- **`starts a new attempt after a failed one`**: the first attempt rejects with `Error('nope')` and the second resolves `'ok'`. It confirms that a rejection does not leave the wrapper stuck, and that `attempt` ends at 2.

## Relationships
- No graph neighbors are listed for this file.
- It imports and exercises `singleFlight` from `@/infrastructure/http/single-flight.ts`, the only code under test.

## Notes
- Uses Vitest (`describe`, `it`, `expect`, `vi`). `vi.fn` spies on the start function.
- The tests return promise chains rather than using `async`/`await`.

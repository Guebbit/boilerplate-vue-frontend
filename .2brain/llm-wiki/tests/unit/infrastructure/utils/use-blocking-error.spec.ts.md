---
source: tests/unit/infrastructure/utils/use-blocking-error.spec.ts
source_sha256: cd49740ba0c1d98fbc9af90a5176440578c7bd55415fe168081631c57c2aa23c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:11:10.509938+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-blocking-error.spec.ts

## Purpose
Vitest unit tests for the `useBlockingError` composable (`src/infrastructure/utils/use-blocking-error.ts`). They cover its three operations (`report`, `warn`, `clear`) and per-call state isolation. The file also asserts that `warn()` never sends anything to Faro, unlike `report()`, which does.

## Key elements
- **`captureExceptionMock`**: a `vi.fn()` standing in for the observability store's `captureException`.
- **`vi.mock(...)` of the observability store module**: replaces `useObservabilityStore` so it returns `{ captureException: captureExceptionMock }`.
- **`beforeEach`**: calls `vi.clearAllMocks()` so call history doesn't leak between tests.
- **`report()` tests**: given an `Error`, `message.value` equals the error's message, `type.value` is `'error'`, and `captureException` is called with the same error object.
- **`warn()` tests**: given a string, `message.value` is that string and `type.value` is `'warning'`. `captureException` is not called.
- **`clear()` tests**: resets `message.value` to `undefined` after a `report`. It is also safe to call before anything has failed.
- **Independent instances test**: calling `useBlockingError()` twice gives separate state. Reporting on one leaves the other's `message.value` `undefined`.

## Relationships
None. The dependency graph lists no neighbors for this file. It imports `useBlockingError` from the `@/infrastructure/utils/` alias and mocks the observability store module, but neither is recorded as a graph neighbor.

## Notes
- The observability store is stubbed because the real `captureException` is a no-op until Faro connects. A test against the real one would pass whether or not the code called it.
- The "not reported" assertion is the one behavioural difference from `notifyErrorMessages` that this file singles out. The header comment says a sibling spec proves `notifyErrorMessages` does reach Faro. It encodes the rule that an expected absence, such as "no order matches this reference", is a warning and not a failure.

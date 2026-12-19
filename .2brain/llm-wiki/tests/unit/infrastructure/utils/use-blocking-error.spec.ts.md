---
source: tests/unit/infrastructure/utils/use-blocking-error.spec.ts
generated_at: 2026-12-19T06:41:45.359361+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-blocking-error.spec.ts

## Purpose
Vitest unit tests for the `useBlockingError` composable (`src/infrastructure/utils/use-blocking-error.ts`). They verify its `report()`, `warn()` and `clear()` behavior and that each call returns independent state. A key assertion is that `warn()` never reaches Faro, while `report()` does. This is the counterpart to what `errors.spec.ts` proves for `notifyErrorMessages`.

## Key elements
- **`captureExceptionMock`**: a `vi.fn()` that stands in for the observability store's `captureException`.
- **`vi.mock(...)` of the observability store module**: replaces `useObservabilityStore` so it returns `{ captureException: captureExceptionMock }`. The real `captureException` is a no-op until Faro connects, so tests against it would pass vacuously either way.
- **`beforeEach`**: calls `vi.clearAllMocks()` so call history doesn't leak between tests.
- **`report()` tests**:
  - The message is taken from the caught error.
  - `type` becomes `'error'`.
  - `captureException` is called with the error.
- **`warn()` tests**:
  - The message is the given text.
  - `type` becomes `'warning'`.
  - `captureException` is not called, because an expected absence is not a failure.
- **`clear()` tests**:
  - It resets `message` to `undefined` after a `report()`.
  - It is safe to call before anything has failed.
- **Independent instances test**: reporting on one `useBlockingError()` result leaves a second instance's `message` undefined.

## Relationships
This file has no graph neighbors. It imports `useBlockingError` and reads the returned `message` and `type` refs (via `.value`) while calling `report`, `warn` and `clear`. It also mocks the observability store module so Faro reporting can be observed. Its header comment mentions `errors.spec.ts` and `notifyErrorMessages` as the model for this approach, but it does not import either.

## Notes
- The mock is needed for the `warn()` "never reports" test to mean anything. With a no-op real store, that assertion would hold even if `warn()` did call `captureException`.

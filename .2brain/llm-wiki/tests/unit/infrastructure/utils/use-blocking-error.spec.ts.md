---
source: tests/unit/infrastructure/utils/use-blocking-error.spec.ts
generated_at: 2026-12-14T12:26:36.919796+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-blocking-error.spec.ts

## Purpose
Vitest unit tests for the `useBlockingError` composable (`src/infrastructure/utils/use-blocking-error.ts`). The tests cover its three actions (`report`, `warn`, `clear`) and check that each call gets its own state. A key assertion is that `warn()` never reaches Faro, unlike `report()`.

## Key elements
- **`captureExceptionMock`**: a `vi.fn()` that stands in for the observability store's `captureException`.
- **`vi.mock(...)` of the observability store module**: replaces `useObservabilityStore` so it returns `{ captureException: captureExceptionMock }`.
- **`beforeEach`**: calls `vi.clearAllMocks()` so each test starts with clean mock state.
- **`report()` tests**:
  - The message is taken from the caught error.
  - `type` is `'error'`.
  - `captureException` is called with the original error object.
- **`warn()` tests**:
  - The message is the given text.
  - `type` is `'warning'`.
  - `captureException` is not called, because an expected absence is not a failure.
- **`clear()` tests**:
  - It resets `message` to `undefined` after a `report`.
  - It is safe to call before anything has failed.
- **Independent instances test**: reporting on one `useBlockingError()` instance leaves a second instance's `message` as `undefined`.

## Relationships
This file has no dependency-graph neighbors. It imports the composable under test and mocks the observability store module, which is how Faro reporting is observed. Its header comment refers to a sibling spec, `errors.spec.ts`, which proves that `notifyErrorMessages` does report to Faro. This spec asserts that `warn` does not.

## Notes
- The observability store is stubbed because the real `captureException` does nothing until Faro connects. A test against the real one would pass whether or not the code was wrong.
- The "not called" assertion for `warn` is the main reason this file exists. It would pass for the wrong reason without the stub.

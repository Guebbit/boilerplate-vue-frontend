---
source: tests/unit/infrastructure/utils/use-blocking-error.spec.ts
source_sha256: cd49740ba0c1d98fbc9af90a5176440578c7bd55415fe168081631c57c2aa23c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:57:35.546727+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-blocking-error.spec.ts

## Purpose
Vitest unit tests for the `useBlockingError` composable. They cover its three operations, `report()`, `warn()` and `clear()`, and check that each call to the composable gets its own state. The key assertion is that `warn()` does not send anything to Faro, while `report()` does. This mirrors how `errors.spec.ts` proves that `notifyErrorMessages` does report.

## Key elements
- **`captureExceptionMock`**: a `vi.fn()` standing in for the observability store's `captureException`. `vi.mock` replaces `useObservabilityStore` so that it returns this mock.
- **`beforeEach`**: calls `vi.clearAllMocks()` so call history doesn't carry over between tests.
- **`report()` tests**:
  - The message is set from the caught error's message.
  - `type` becomes `'error'`.
  - `captureException` is called with the original error.
- **`warn()` tests**:
  - The message is set from the given text.
  - `type` becomes `'warning'`.
  - `captureException` is never called.
- **`clear()` tests**:
  - Resets `message` to `undefined` after a `report()`.
  - Is safe to call before anything has failed.
- **Independent instances test**: reporting on one `useBlockingError()` result leaves a second instance's `message` as `undefined`.

## Relationships
- This file has no graph neighbors. It imports `useBlockingError` (module path `@/infrastructure/utils/use-blocking-error.ts`) as the code under test, and mocks `useObservabilityStore` (module path `@/infrastructure/observability/store.ts`).
- Its header comment refers to `errors.spec.ts` and `notifyErrorMessages`, but it does not import them.

## Notes
- The observability store is stubbed because the real `captureException` does nothing until Faro connects. A test against the real one would pass whether or not the code was correct, so it would prove nothing. The `warn()` "never reports" test depends on the stub for this reason.
- The composable's returned `message` and `type` are read through `.value`, so they are refs.

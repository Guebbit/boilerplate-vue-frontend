---
source: tests/unit/app/vue-error-handler.spec.ts
source_sha256: 17f1cbe872c1bebe851d9090f6f2db5bd3131c3007cf6a12d7589b42de464d3e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:27:21.956143+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError` from `@/app/vue-error-handler`, the implementation behind `app.config.errorHandler`. They check that an uncaught component error is reported to Faro, that the visitor is told something broke, and that the handler never throws a second error that would replace the original.

## Key elements
- `captureException` — `vi.fn()` stub standing in for the observability store's `captureException`.
- `addMessage` — `vi.fn()` stub standing in for the notifications store's toast dispatcher.
- Module mocks:
  - `src/infrastructure/observability/store.ts` provides `useObservabilityStore` returning `{ captureException }`.
  - `@guebbit/vue-toolkit` provides `useNotificationsStore` returning `{ addMessage }`.
  - `@/i18n` provides an identity `translate`, so assertions compare dictionary keys rather than translated text.
- `beforeEach(() => vi.clearAllMocks())` — resets call history between tests.
- Test cases in `describe('handleUncaughtVueError')`:
  - An `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast is `addMessage(GENERIC_ERROR_KEY)`, never the raw thrown value.
  - The handler does not throw when `captureException` throws (simulating Pinia not being active yet).

## Relationships
- Tests `handleUncaughtVueError` in `@/app/vue-error-handler`. It is called as `(error, null, info)`, where the second argument is `null` and the third is a string such as `'render function'` or `'setup'`.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages` to assert the toast payload.
- Replaces the observability store, the toolkit's notifications store and `@/i18n` with mocks, so no real Faro, Pinia or translation code runs.

## Notes
- The "not ready" test makes only `captureException` throw (`mockImplementationOnce`). It asserts that the handler doesn't throw, and nothing more. It doesn't check whether the toast still fires.
- The toast assertion only checks the argument passed to `addMessage`. Because `translate` is mocked as identity, it doesn't verify any real translation.

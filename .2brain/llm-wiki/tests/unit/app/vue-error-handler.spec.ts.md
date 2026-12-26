---
source: tests/unit/app/vue-error-handler.spec.ts
source_sha256: 17f1cbe872c1bebe851d9090f6f2db5bd3131c3007cf6a12d7589b42de464d3e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:51:48.586395+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError` (from `@/app/vue-error-handler`), the implementation behind `app.config.errorHandler`. It verifies that an uncaught component error is reported to Faro, shows the visitor a generic error toast, and never throws a second error that would replace the original.

## Key elements
- `captureException` / `addMessage`: `vi.fn()` stubs for the observability store's `captureException` and the notifications store's `addMessage`.
- Module mocks:
  - `src/infrastructure/observability/store.ts`: `useObservabilityStore` returns `{ captureException }`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `@/i18n`: `translate` is the identity function, so assertions see the dictionary key and not a translation.
- `beforeEach(() => vi.clearAllMocks())`: resets call history between tests.
- Test cases:
  - An `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast uses `GENERIC_ERROR_KEY` (from `@/app/utils/error-messages`), never the raw thrown value.
  - If `captureException` throws (simulating "pinia not active"), the handler does not throw.

## Relationships
- Tests `handleUncaughtVueError` from `@/app/vue-error-handler`.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages` to assert the toast argument.
- Replaces the observability store, the `@guebbit/vue-toolkit` notifications store and the `@/i18n` `translate` function with mocks. No real stores or translations are involved.

## Notes
- The handler is always called as `(error, null, '<info string>')`, matching Vue's `(err, instance, info)` signature, with a `null` instance.
- The "stores not ready" test fakes failure with a single `mockImplementationOnce` throw on `captureException`. It does not make `addMessage` fail.

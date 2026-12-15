---
source: tests/unit/app/vue-error-handler.spec.ts
generated_at: 2026-12-14T12:14:35.742173+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError`, the implementation behind `app.config.errorHandler`. They check that an error thrown by a component's render, setup or watcher with nothing downstream to catch it is reported to Faro and signalled to the visitor. They also check that the handler never throws a second error that would replace the one it is reporting.

## Key elements
- **`captureException` / `addMessage`**: `vi.fn()` stubs for the observability store's `captureException` and the toast dispatcher's `addMessage`. `beforeEach` clears them with `vi.clearAllMocks()`.
- **Module mocks**:
  - The observability store module (imported in the test as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `@/i18n`: `translate` is the identity function, so assertions see the dictionary key and not a translated string.
- **Test cases** in `describe('handleUncaughtVueError')`:
  - A thrown `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast is called with `GENERIC_ERROR_KEY`, not the raw thrown value.
  - The handler does not throw when `captureException` itself throws (simulating Pinia not being active).

## Relationships
- Imports `handleUncaughtVueError` from `@/app/vue-error-handler`, the unit under test.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages`, and uses it as the expected toast argument.
- Replaces the observability store, the `@guebbit/vue-toolkit` notifications store and `@/i18n` with mocks, so none of them run for real.

## Notes
- Each test calls the handler with `null` as the second argument (the component instance) and an info string such as `'render function'` or `'setup'`.
- The "not ready" test only makes `captureException` throw, using `mockImplementationOnce`. It does not make the notifications store fail.

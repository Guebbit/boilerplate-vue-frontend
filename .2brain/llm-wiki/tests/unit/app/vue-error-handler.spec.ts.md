---
source: tests/unit/app/vue-error-handler.spec.ts
generated_at: 2026-12-19T06:35:12.975591+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError`, the implementation behind `app.config.errorHandler`. They check that an error thrown by a component (render, setup or watcher) with nothing downstream to catch it is reported to Faro and surfaces a generic toast to the visitor. They also check that the handler never throws a second error that would replace the one it is reporting.

## Key elements
- **`captureException` mock**: stands in for the observability store's `captureException`.
- **`addMessage` mock**: stands in for the notification store's toast dispatcher.
- **`vi.mock` calls** replace three modules:
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `@/i18n`: `translate` is the identity function, so assertions see the dictionary key instead of a translation.
- **`beforeEach`**: calls `vi.clearAllMocks()` so each test starts clean.
- **Test cases** (`describe('handleUncaughtVueError')`):
  - A thrown `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast is `addMessage(GENERIC_ERROR_KEY)`, never the raw thrown value.
  - If `captureException` throws (simulating Pinia not being active), the handler does not throw.

## Relationships
- Imports `handleUncaughtVueError` from `@/app/vue-error-handler`, the module under test.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages` to assert which toast message is shown.
- Mocks the observability store, `@guebbit/vue-toolkit` notifications and `@/i18n`, so none of the real implementations run.

## Notes
- The handler is called as `(error, null, info)`, where `null` is the second argument (the component instance slot) and `info` is a string such as `'render function'` or `'setup'`.
- The "stores not ready" test only makes `captureException` throw, using `mockImplementationOnce`. It does not make `addMessage` throw.
- Because `translate` is mocked as the identity, the tests check the message key, not the localized text.

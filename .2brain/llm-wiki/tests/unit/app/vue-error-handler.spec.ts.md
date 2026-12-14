---
source: tests/unit/app/vue-error-handler.spec.ts
generated_at: 2026-12-14T08:59:59.992340+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError` (`@/app/vue-error-handler`), the implementation behind `app.config.errorHandler`. They check that an uncaught component error (render/setup/watcher) is reported to Faro, shows the visitor a generic toast, and never throws a second error that would mask the original.

## Key elements
- `captureException` — `vi.fn()` stub for the observability store's `captureException`.
- `addMessage` — `vi.fn()` stub for the notifications store's toast dispatcher.
- Module mocks:
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `@/i18n`: `translate` is the identity function, so assertions see the dictionary key instead of a translation.
- `beforeEach(() => vi.clearAllMocks())` resets call state between tests.
- Test cases in `describe('handleUncaughtVueError')`:
  - A thrown `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast is called with `GENERIC_ERROR_KEY`, never the raw thrown value.
  - If `captureException` throws (simulating "pinia not active"), the handler does not throw.

## Relationships
- Tests `handleUncaughtVueError` from `@/app/vue-error-handler`.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages` to assert the toast message.
- Replaces the observability store, `@guebbit/vue-toolkit` notifications store, and `@/i18n` with mocks, so no real stores or translations are used.

## Notes
- The toast assertion only checks the first argument as `GENERIC_ERROR_KEY` via `toHaveBeenCalledWith(GENERIC_ERROR_KEY)`, which works because `translate` is mocked as identity.
- The "not ready" test makes only `captureException` throw (`mockImplementationOnce`). It does not cover the toast store failing.

---
source: tests/unit/app/vue-error-handler.spec.ts
generated_at: 2026-12-15T05:30:19.410196+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError`, the implementation behind `app.config.errorHandler`. They verify that an error thrown by a component's render, setup or watcher, with nothing downstream to catch it, is reported to Faro and surfaced to the visitor as a generic toast. They also verify that the handler never throws a second error that would replace the original.

## Key elements
- `captureException` and `addMessage`: `vi.fn()` stubs for the observability store's `captureException` and the notification store's `addMessage`.
- Module mocks:
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `@/i18n`: `translate` is the identity function, so assertions see the dictionary key rather than a translated string.
- `beforeEach(() => vi.clearAllMocks())`: resets call history between tests.
- Test cases in `describe('handleUncaughtVueError')`:
  - An `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast uses `GENERIC_ERROR_KEY`, never the raw thrown value.
  - The handler does not throw when `captureException` throws (simulating an inactive Pinia / store not ready).

## Relationships
- Tests `handleUncaughtVueError` from `@/app/vue-error-handler`.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages` and uses it as the expected toast argument.
- Replaces the observability store, the `@guebbit/vue-toolkit` notifications store and `@/i18n` with mocks, so no real stores or translations are involved.

## Notes
- The handler is called as `(error, null, info)`, matching Vue's `errorHandler` signature (error, instance, info string).
- The "store not ready" test makes only `captureException` throw (`mockImplementationOnce`). It does not simulate the notifications store failing.
- The tests check only that `addMessage` is called with `GENERIC_ERROR_KEY`. They don't check any further arguments.

---
source: tests/unit/app/vue-error-handler.spec.ts
generated_at: 2026-12-19T04:39:06.081373+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/app/vue-error-handler.spec.ts

## Purpose
Unit tests for `handleUncaughtVueError`, the implementation behind `app.config.errorHandler`. The tests pin down three guarantees. An uncaught component error (render, setup or watcher) must reach Faro. The visitor must be told something broke. The handler must never throw a second error that replaces the one it is reporting.

## Key elements
- `captureException` / `addMessage`: `vi.fn()` stubs for the observability store's `captureException` and the toast dispatcher's `addMessage`.
- Module mocks:
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`) → `useObservabilityStore()` returns `{ captureException }`.
  - `@guebbit/vue-toolkit` → `useNotificationsStore()` returns `{ addMessage }`.
  - `@/i18n` → `translate` is the identity function, so assertions see the dictionary key rather than a translation.
- `beforeEach(() => vi.clearAllMocks())`: resets call history between tests.
- Test cases in `describe('handleUncaughtVueError')`:
  - A thrown `Error` is passed to `captureException` as the same instance.
  - A non-Error throw (a string) is wrapped, so `captureException` receives an `Error` instance.
  - The toast is called with `GENERIC_ERROR_KEY` (from `@/app/utils/error-messages`), never the raw thrown value.
  - If `captureException` throws (simulating an inactive Pinia), the handler does not throw.

## Relationships
- Imports and tests `handleUncaughtVueError` from `@/app/vue-error-handler`.
- Imports `GENERIC_ERROR_KEY` from `@/app/utils/error-messages` for the toast assertion.
- Replaces the observability store, the notifications store from `@guebbit/vue-toolkit`, and `translate` from `@/i18n` with mocks, so no real stores or Faro are involved.

## Notes
- The handler is called as `(error, null, info)`, matching Vue's `errorHandler` signature. The tests pass `null` as the second argument and `'render function'` or `'setup'` as the third.
- The "does not throw" test makes `captureException` throw once. It never asserts that the toast is still shown in that case.

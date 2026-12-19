---
source: tests/unit/infrastructure/utils/use-ambient-error.spec.ts
generated_at: 2026-12-19T04:44:08.886876+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-ambient-error.spec.ts

## Purpose
Unit tests for `useAmbientError` (imported via the `@/infrastructure/utils/use-ambient-error.ts` alias). The composable handles fire-and-forget reads that fail and have no view to display an error in. It shows a toast, and the real error still goes to the observability store. The toast and observability dependencies are stubbed.

## Key elements
- `addMessageMock`: stub for the notifications store's `addMessage` (the toast dispatcher).
- `captureExceptionMock`: stub for the observability store's `captureException`.
- `vi.mock` calls:
  - `@guebbit/vue-toolkit` returns `useNotificationsStore` with `addMessage`.
  - The `@/infrastructure/observability/store.ts` alias returns `useObservabilityStore` with `captureException`.
  - `@/i18n` returns `translate` as an identity function (it returns the key).
- `beforeEach`: calls `vi.clearAllMocks()` so call counts don't carry over between tests.
- Test "toasts the API message and reports the original error":
  - Passes an API-shaped error, `{ status: 500, errors: [{ message: 'boom' }] }`.
  - Expects `addMessage` to be called with `'boom'`.
  - Expects `captureException` to be called with the original error object.
- Test "toasts a failure that never got an answer":
  - Passes `new Error('offline')`.
  - Expects `addMessage` to be called exactly once.

## Relationships
- The graph lists no neighbors for this file.
- It tests `useAmbientError`, imported through an alias. Calling `useAmbientError()` returns a handler that takes the error.
- It replaces three modules with mocks: `@guebbit/vue-toolkit` (notifications store), the observability store module and `@/i18n` (`translate`).

## Notes
- The second test only checks that a toast is shown once. It doesn't check the toast text or whether `captureException` is called.
- The `translate` mock returns its key unchanged, so any translated text appears as the raw key.

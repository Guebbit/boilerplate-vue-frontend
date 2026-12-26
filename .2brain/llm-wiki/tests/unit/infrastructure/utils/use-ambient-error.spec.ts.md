---
source: tests/unit/infrastructure/utils/use-ambient-error.spec.ts
source_sha256: 062e652ad6ed7834393f7acab1b04b917a3c4f4c965d52670dd4e98d47c43af4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:53.222844+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-ambient-error.spec.ts

## Purpose
Unit tests for `useAmbientError`, the handler for fire-and-forget reads that fail. Such reads have no view to show an error in, so the handler shows a toast. The real error is still sent to the observability store.

## Key elements
- `addMessageMock`: a stub for the toast dispatcher (`addMessage`).
- `captureExceptionMock`: a stub for the observability store's `captureException`.
- `vi.mock('@guebbit/vue-toolkit', ...)`: replaces `useNotificationsStore` with an object whose `addMessage` is `addMessageMock`.
- `vi.mock('@/infrastructure/observability/store.ts', ...)`: replaces `useObservabilityStore` with an object whose `captureException` is `captureExceptionMock`.
- `vi.mock('@/i18n', ...)`: replaces `translate` with an identity function that returns the key.
- `beforeEach`: calls `vi.clearAllMocks()` so call counts don't carry over between tests.
- Test "toasts the API message and reports the original error":
  - Input is an API-style error, `{ status: 500, errors: [{ message: 'boom' }] }`.
  - Expects `addMessage` to be called with `'boom'`.
  - Expects `captureException` to be called with the original error object.
- Test "toasts a failure that never got an answer":
  - Input is `new Error('offline')`.
  - Expects `addMessage` to be called exactly once.

## Relationships
- This file has no graph neighbors. It imports `useAmbientError` (the module under test, via the `@/infrastructure/utils/use-ambient-error.ts` alias), and `useAmbientError()` returns a function that takes the error.
- It mocks `useNotificationsStore` from the `@guebbit/vue-toolkit` package, `useObservabilityStore` from the `@/infrastructure/observability/store.ts` alias path, and `translate` from `@/i18n`. No real store or i18n code runs.

## Notes
- The second test doesn't check the toast text, so it doesn't show which message is used for a non-API error. The `translate` stub suggests a translation key may be used, but the file doesn't confirm this.
- The second test doesn't check whether `captureException` is called for the plain `Error`.

---
source: tests/unit/infrastructure/utils/use-ambient-error.spec.ts
source_sha256: 062e652ad6ed7834393f7acab1b04b917a3c4f4c965d52670dd4e98d47c43af4
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:26:26.299638+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-ambient-error.spec.ts

## Purpose
Unit tests for `useAmbientError` from `src/infrastructure/utils/use-ambient-error.ts`. The tests document the behavior for a fire-and-forget read that fails and so has no view to show an error in. In that case the user gets a toast, and the real error still goes to the observability store.

## Key elements
- `addMessageMock`: stub for the toast dispatcher (`addMessage`).
- `captureExceptionMock`: stub for the observability store's `captureException`.
- `vi.mock` calls:
  - `@guebbit/vue-toolkit` is mocked so `useNotificationsStore` returns `{ addMessage }`.
  - `src/infrastructure/observability/store.ts` is mocked so `useObservabilityStore` returns `{ captureException }`.
  - `@/i18n` is mocked so `translate` returns the key unchanged.
- `beforeEach`: calls `vi.clearAllMocks()` so call counts don't leak between tests.
- Test cases:
  - Given an API-shaped error `{ status: 500, errors: [{ message: 'boom' }] }`, `addMessage` is called with `'boom'` and `captureException` is called with the original error.
  - Given a plain `Error('offline')`, which never got an answer, `addMessage` is called exactly once.

## Relationships
No graph neighbors. The file depends only on its direct imports: the module under test and the three mocked modules listed above.

## Notes
- `useAmbientError()` returns a handler function that is invoked with the error, as in `useAmbientError()(error)`.
- In the second test, only the toast count is asserted. The message text and the observability call are not checked for non-API errors.
- Because `translate` is mocked as an identity function, any translated text would appear as its i18n key in these tests.

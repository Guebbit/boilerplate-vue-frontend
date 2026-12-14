---
source: tests/unit/infrastructure/utils/use-ambient-error.spec.ts
generated_at: 2026-12-14T09:11:00.521841+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-ambient-error.spec.ts

## Purpose
Unit tests for `useAmbientError`, a helper for fire-and-forget reads that fail with no view to display an error in. The expected behavior is that the failure shows a toast, while the real error is still sent to the observability store. Both stores are stubbed.

## Key elements
- `addMessageMock`: stub for the toast dispatcher (`addMessage` from the notifications store).
- `captureExceptionMock`: stub for the observability store's `captureException`.
- `vi.mock` calls:
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - The observability store module (`useObservabilityStore`) returns `{ captureException }`.
  - `@/i18n`: `translate` returns the key it is given.
- `beforeEach`: calls `vi.clearAllMocks()` so call counts do not leak between tests.
- Test cases in `describe('useAmbientError')`:
  - An API-shaped error (`{ status: 500, errors: [{ message: 'boom' }] }`) toasts `'boom'`, and the original error object is passed to `captureException`.
  - A plain `Error('offline')`, a failure that never got an answer, produces exactly one toast.

## Relationships
This file has no graph neighbors. It tests the `useAmbientError` hook (imported via the `@/infrastructure/utils/use-ambient-error.ts` alias), calling `useAmbientError()(error)` since the hook returns a handler function. It mocks the toolkit's notifications store, the observability store and the i18n `translate`.

## Notes
- The second test only checks that one toast is shown. It does not assert the message text or that the error is captured.
- Because `translate` is stubbed to return its key, any translated message would appear as the raw key in assertions.

---
source: tests/unit/infrastructure/utils/use-ambient-error.spec.ts
generated_at: 2026-12-15T05:36:51.572435+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-ambient-error.spec.ts

## Purpose
Unit tests for `useAmbientError`, the handler for fire-and-forget reads that fail and have no view to display an error in. The expected behavior is that the user gets a toast, while the real error is still reported to the observability store. The toast and observability stores are stubbed.

## Key elements
- `addMessageMock`: stub for the toast dispatcher (`addMessage`).
- `captureExceptionMock`: stub for the observability store's `captureException`.
- Module mocks:
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@/i18n`: `translate` returns the key unchanged.
- `beforeEach`: calls `vi.clearAllMocks()` so each test starts with clean mock call history.
- Test "toasts the API message and reports the original error": passes `{ status: 500, errors: [{ message: 'boom' }] }`. It expects `addMessage` to be called with `'boom'` and `captureException` to receive the original error object.
- Test "toasts a failure that never got an answer": passes `new Error('offline')`. It expects `addMessage` to be called exactly once.

## Relationships
- Tests `useAmbientError`, imported from `@/infrastructure/utils/use-ambient-error.ts` and called as `useAmbientError()(error)`. This file has no graph neighbors.
- Replaces the toolkit's notifications store, the observability store and the i18n `translate` function with mocks. The real implementations are never exercised.

## Notes
- `useAmbientError()` returns a function that takes the error, so the tests call it twice in a row.
- With `translate` mocked as an identity function, i18n keys are returned as-is. The second test only checks that a toast fires once, not what text it shows.

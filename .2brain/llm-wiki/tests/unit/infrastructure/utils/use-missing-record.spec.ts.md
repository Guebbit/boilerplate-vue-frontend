---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
source_sha256: fc2eaabccc8938a93f4762440bf01c6e496ffaf0fa7dcf690c3fdd2195db9ee5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:32:04.304941+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Unit tests for the `useMissingRecord` composable in `src/infrastructure/utils/use-missing-record.ts`. When a record page gets "not found" or "forbidden" from the API, it redirects to the Error page. Any other failure shows a toast and leaves the user on the page. The router, toast store, observability store and i18n are all mocked, so the tests only check which branch a given error picks.

## Key elements
- **Mocks**
  - `replaceMock`: stands in for the router's `replace`.
  - `addMessageMock`: stands in for the toast store's `addMessage`, from `useNotificationsStore` in `@guebbit/vue-toolkit`.
  - `captureExceptionMock`: stands in for the observability store's `captureException`.
  - `vue-router` is mocked so `useRouter()` returns `replace` and a `currentRoute` with locale `it`.
  - `translate` from `@/i18n` is mocked to return its key unchanged.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **Test cases** for `useMissingRecord()(error)`:
  - **404** calls `replace` with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`. No toast is shown.
  - **403** calls `replace` with the same shape, `status: 403` and message `navigation.error-forbidden`.
  - **Other status (500 with `errors[0].message`)** does not call `replace`. It shows a toast with the first error message (`'boom'`) and calls `captureException` with the original error.
  - **A plain `Error('offline')`** (no API answer) does not call `replace`, and a toast is shown.

## Relationships
- Tests the `useMissingRecord` composable from `src/infrastructure/utils/use-missing-record.ts`.
- Stubs `vue-router`, `@guebbit/vue-toolkit`, the observability store module (`@/infrastructure/observability/store.ts`) and `@/i18n` through Vitest module mocks.
- No graph neighbors are listed for this file.

## Notes
- `useMissingRecord()` returns a handler function, so the tests call `useMissingRecord()(error)`.
- The Error-page locale comes from `currentRoute.value.params.locale`.
- The message keys are asserted as raw strings because `translate` is stubbed as an identity function.
- The test titles say the redirect uses `replace` so the dead history entry is dropped. The tests only check that `replace` is called.
- Only the 500 test asserts `captureException`. The `Error('offline')` test checks the toast but not `captureException`.

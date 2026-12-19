---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
generated_at: 2026-12-19T04:44:20.320382+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Unit tests for the `useMissingRecord` composable (`src/infrastructure/utils/use-missing-record.ts`). They check one decision: when a record page gets an error from the API, a 404 or 403 sends the visitor to the `Error` page, and any other failure shows a toast and keeps the visitor on the page. The router, toast store, observability store and i18n are all mocked, so only this status-based branching is tested.

## Key elements
- **`replaceMock`**: stub for the router's `replace`. It resolves a promise.
- **`addMessageMock`**: stub for the notifications store's `addMessage`, which shows a toast.
- **`captureExceptionMock`**: stub for the observability store's `captureException`.
- **Module mocks**:
  - `vue-router`: `useRouter()` returns `replace` and a `currentRoute` whose params have `locale: 'it'`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore()` returns `{ addMessage }`.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore()` returns `{ captureException }`.
  - `@/i18n`: `translate` returns the key it is given.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **Test cases** (each calls `useMissingRecord()(error)`):
  - **404**: calls `replace` with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`. No toast is shown.
  - **403**: calls `replace` with the Error route, `status: 403` and `message: 'navigation.error-forbidden'`.
  - **Other status (500 with `errors: [{ message: 'boom' }]`)**: does not navigate. It calls `addMessage('boom')` and `captureException(error)` with the original error.
  - **Plain `Error('offline')`** (no status): does not navigate. It shows a toast.

## Relationships
- Tests `useMissingRecord` from `src/infrastructure/utils/use-missing-record.ts`, imported as `@/infrastructure/utils/use-missing-record.ts`.
- Mocks `vue-router`, `@guebbit/vue-toolkit`, the observability store module and `@/i18n`.
- The test names state two behaviours of the Error route: it uses the visitor's locale from the current route, and it "replaces the dead entry". The only assertion on this is that `replace` is called.

## Notes
- Since `translate` is mocked to return its key, the tests assert i18n keys (`error-page.not-found`, `navigation.error-forbidden`), not translated text.
- The 404 and 403 cases assert no `captureException` call only indirectly. The 404 test checks that no toast was shown, and the 403 test does not assert the toast either.

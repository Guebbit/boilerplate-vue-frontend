---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
generated_at: 2026-12-19T06:42:06.544467+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Unit tests for the `useMissingRecord` composable from `src/infrastructure/utils/use-missing-record.ts`. The composable handles API failures on a record page. A 404 ("not there") or 403 ("not yours") sends the user to the Error page, and any other failure shows a toast and keeps the user on the page. The router, toast store, observability store and i18n are all stubbed, so the tests only check which of the two outcomes a given status triggers.

## Key elements
- **`replaceMock`**: stub for the router's `replace`. It returns a resolved promise.
- **`addMessageMock`**: stub for the notifications store's `addMessage`, which is the toast dispatcher.
- **`captureExceptionMock`**: stub for the observability store's `captureException`.
- **`vi.mock(...)` calls**: replace four modules.
  - `vue-router`: `useRouter` returns `replace` and a `currentRoute` with `params.locale = 'it'`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore`.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore`.
  - `@/i18n`: `translate` returns the key unchanged.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **Test cases** (`describe('useMissingRecord')`), each calling `useMissingRecord()(error)`:
  - **404**: calls `replace` with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`. No toast is shown.
  - **403**: calls `replace` with status 403 and message `navigation.error-forbidden`.
  - **Other status (500 with `errors[0].message`)**: does not call `replace`. It toasts `'boom'` and calls `captureException` with the original error.
  - **Plain `Error('offline')`** (no status): does not call `replace`, and a toast is shown.

## Relationships
The only module under test is `src/infrastructure/utils/use-missing-record.ts`, imported for real as `@/infrastructure/utils/use-missing-record.ts`. Everything it depends on is mocked: `vue-router`, `@guebbit/vue-toolkit`, the observability store and `@/i18n`.

## Notes
- `useMissingRecord()` returns a handler function, so the tests call it as `useMissingRecord()(error)`.
- The locale on the Error route comes from the current route's `params.locale`. The test fixes it to `'it'`.
- `translate` is mocked as the identity function, so the assertions compare against i18n keys, not translated text.
- The "other failure" test expects `captureException` to be called with the error. The "never got an answer" test only checks that a toast was added, and does not check `captureException`.

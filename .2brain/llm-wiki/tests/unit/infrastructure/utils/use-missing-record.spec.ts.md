---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
generated_at: 2026-12-14T12:26:59.245650+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Unit tests for `useMissingRecord`, the error handler a record page uses when loading a record fails. The router, toast store, observability store and i18n are all stubbed. The tests check one thing: which of two outcomes a given error status produces. A "not there" or "not yours" answer (404/403) sends the user to the Error page. Any other failure shows a toast and leaves the page where it is.

## Key elements
- **Mocks**
  - `replaceMock`: stubs the router's `replace`.
  - `addMessageMock`: stubs the notifications store's `addMessage`.
  - `captureExceptionMock`: stubs the observability store's `captureException`.
  - The mocked router's `currentRoute` has `params.locale = 'it'`.
  - The mocked `translate` returns the key it is given.
- **`beforeEach`**: calls `vi.clearAllMocks()` so each test starts clean.
- **Test cases** (`describe('useMissingRecord')`; each calls `useMissingRecord()(error)`):
  - **404**: calls `replace` with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`, and no toast is shown.
  - **403**: calls `replace` with the Error route, `status: 403` and `message: 'navigation.error-forbidden'`.
  - **Other status (500)**: no `replace`. It toasts the first `errors[].message` (`'boom'`) and passes the whole error to `captureException`.
  - **Plain `Error('offline')`** with no status: no `replace`, and a toast is shown.

## Relationships
- This file has no graph neighbors, so it has no tracked dependency-graph interactions.
- It imports `useMissingRecord` from `@/infrastructure/utils/use-missing-record.ts`, which is the code under test.
- It mocks `vue-router` (`useRouter`), `@guebbit/vue-toolkit` (`useNotificationsStore`), the observability store module (`useObservabilityStore`) and `@/i18n` (`translate`). These are the dependencies the handler is expected to use.

## Notes
- The 404 test is titled as navigating "in the visitor locale, replacing the dead entry". That means `replace`, not `push`, is used, and the locale comes from the current route params.
- The test for a failure that "never got an answer" asserts only that a toast was added. It does not check whether `captureException` is called.
- The 403 and 404 cases do not assert on `captureException`.

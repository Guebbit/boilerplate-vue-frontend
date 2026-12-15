---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
generated_at: 2026-12-15T05:37:14.209742+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Unit tests for `useMissingRecord`, the error handler a record page uses when loading a record fails. The tests check one rule: a 404 or 403 from the API sends the user to the Error page, and any other failure shows a toast and keeps the user on the page. The router, toast store, observability store and i18n are all stubbed, so the status-to-outcome choice is the only thing tested.

## Key elements
- `replaceMock`: stub for the router's `replace`. It resolves a promise.
- `addMessageMock`: stub for the notifications store's `addMessage`, which shows the toast.
- `captureExceptionMock`: stub for the observability store's `captureException`.
- `vi.mock(...)` calls replace four modules:
  - `vue-router`: `useRouter` returns `replace` and a `currentRoute` with `params.locale = 'it'`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - The observability store module (`@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@/i18n`: `translate` returns the key it is given.
- `beforeEach`: calls `vi.clearAllMocks()` so call history doesn't carry over between tests.
- Test cases in `describe('useMissingRecord')`:
  - **404:** calls `replace` with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`. No toast is shown.
  - **403:** calls `replace` to the Error page with `status: 403` and `message: 'navigation.error-forbidden'`.
  - **Other status (500 with `errors[0].message = 'boom'`):** no redirect. The toast is called with `'boom'` and `captureException` receives the error object.
  - **No-answer failure (`new Error('offline')`):** no redirect, and a toast is shown.

## Relationships
- The file has no graph neighbors. It imports `useMissingRecord` from the `use-missing-record` module under `@/infrastructure/utils/`, which is the code under test. It is called as `useMissingRecord()(error)`, so it returns a handler function.
- It mocks `vue-router`, `@guebbit/vue-toolkit`, the observability store and `@/i18n`. These appear to be the collaborators the implementation uses, judging by the mocks.

## Notes
- The expected redirect params take their locale from the current route (`'it'`). The test titles say this makes the redirect "in the visitor locale" and that it replaces the dead history entry (`replace`, not `push`).
- Because `translate` is stubbed to return its key, the tests assert on the translation keys `error-page.not-found` and `navigation.error-forbidden`, not on translated text.
- The "other failure" test checks that `captureException` is called with the error. The offline-error test checks only that a toast was shown and no redirect happened.

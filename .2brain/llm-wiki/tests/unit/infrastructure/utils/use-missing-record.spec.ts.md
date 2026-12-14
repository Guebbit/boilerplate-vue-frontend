---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
generated_at: 2026-12-14T09:11:31.787524+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Vitest unit spec for `useMissingRecord` (`src/infrastructure/utils/use-missing-record.ts`). It verifies the decision a record page makes when loading fails: a 404 ("not there") or 403 ("not yours") sends the visitor to the Error page, while any other failure shows a toast and keeps the user on the page. The router, toast store, observability store and i18n are all stubbed, so only the status-to-action choice is tested.

## Key elements
- `replaceMock`: stub for the router's `replace`, returning a resolved promise.
- `addMessageMock`: stub for the notifications store's `addMessage` (toast dispatcher).
- `captureExceptionMock`: stub for the observability store's `captureException`.
- `vi.mock(...)` calls:
  - `vue-router`: `useRouter` returns `replace` and a `currentRoute` with `params.locale = 'it'`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@/i18n`: `translate` returns the key unchanged.
- `beforeEach`: calls `vi.clearAllMocks()`.
- Test cases in `describe('useMissingRecord')`:
  - 404: `replace` is called with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`, with no toast.
  - 403: `replace` is called with status 403 and message `navigation.error-forbidden`.
  - Other status (500 with `errors: [{ message: 'boom' }]`): no `replace`, toast called with `'boom'`, and `captureException` called with the error object.
  - A plain `Error('offline')` with no status: no `replace`, a toast is shown.

## Relationships
No graph neighbors. It imports only the module under test, `useMissingRecord`, and mocks its collaborators (`vue-router`, `@guebbit/vue-toolkit`, the observability store, `@/i18n`) rather than using them.

## Notes
- Usage pattern is `useMissingRecord()(error)`: the composable returns a handler that takes the error.
- Because `translate` is mocked as identity, the assertions check i18n keys rather than localized text.
- The locale in the redirect comes from the current route's `params.locale`.
- The 404 and 403 tests don't assert on `captureException`. Only the "other failure" test checks that it is called.

---
source: tests/unit/infrastructure/utils/use-missing-record.spec.ts
source_sha256: fc2eaabccc8938a93f4762440bf01c6e496ffaf0fa7dcf690c3fdd2195db9ee5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:57:48.059131+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/use-missing-record.spec.ts

## Purpose
Unit tests for the `useMissingRecord` composable (`src/infrastructure/utils/use-missing-record.ts`). A record page that gets "not there" or "not yours" from the API is sent to the Error page. Any other failure produces a toast and the page stays. The router, toast store, observability store, and i18n are all stubbed. The tests check only which of the two outcomes a given status picks.

## Key elements
- **Mocks**
  - `replaceMock`: stands in for the router's `replace`. It resolves a promise.
  - `addMessageMock`: stands in for the notifications store's `addMessage`.
  - `captureExceptionMock`: stands in for the observability store's `captureException`.
- **Module mocks**
  - `vue-router`: `useRouter` returns `replace` and a `currentRoute` whose `params.locale` is `'it'`.
  - `@guebbit/vue-toolkit`: `useNotificationsStore` returns `{ addMessage }`.
  - `src/infrastructure/observability/store.ts` (imported as `@/infrastructure/observability/store.ts`): `useObservabilityStore` returns `{ captureException }`.
  - `@/i18n`: `translate` returns the key unchanged.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **Test cases** in `describe('useMissingRecord')`:
  - **404**: calls `replace` with `{ name: 'Error', params: { locale: 'it', status: 404, message: 'error-page.not-found' } }`. No toast is shown.
  - **403**: calls `replace` to the Error page with `status: 403` and `message: 'navigation.error-forbidden'`.
  - **Other status (e.g. 500 with `errors: [{ message: 'boom' }]`)**: no `replace`. The toast gets `'boom'`, and `captureException` receives the error object.
  - **Plain `Error('offline')`** (no answer from the API): no `replace`, and a toast is shown.

## Relationships
- Imports `useMissingRecord` from `src/infrastructure/utils/use-missing-record.ts` (via the `@/` alias). This is the only unit under test, and it is called as `useMissingRecord()(error)`.
- It replaces `vue-router`, `@guebbit/vue-toolkit`, the observability store, and `@/i18n` with the stubs above. These mocks show which collaborators the composable uses.
- The dependency graph lists no neighbors.

## Notes
- `translate` is stubbed as identity, so the assertions check i18n keys (`error-page.not-found`, `navigation.error-forbidden`) and not translated text.
- The 404 test checks that the locale is read from the current route params (`'it'`).
- The test titles say the Error navigation replaces the dead history entry, but the only check is that `router.replace` is called. No test checks that the toast path skips `captureException` for an error with no status.

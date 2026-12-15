---
source: tests/unit/infrastructure/http/http-request.spec.ts
generated_at: 2026-12-15T05:32:33.212969+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-request.spec.ts

## Purpose
Unit tests for the request interceptors (`onRequest`, `onRequestReject`) in `src/infrastructure/http/interceptors.ts`. They check that every outgoing request gets the session credential's bearer token, the active language, and the guest `Analytics-Consent` header when it applies. Refresh-exclusion behavior is covered elsewhere, in `src/modules/<name>/tests/session-refresh.spec.ts`, against MSW.

## Key elements
- **Module mocks** (installed before the dynamic `await import` of the interceptors):
  - `@/infrastructure/session` is mocked with `useSessionStore` (a `viewer` getter) and `sessionCredential()`.
  - `pinia`'s `storeToRefs` is overridden to return the `hasSession` ref.
  - `src/infrastructure/analytics-consent.ts` is mocked with a consent `choice` and `isAnalyticsConsentEnabled`.
  - `@/i18n` is mocked with `getCurrentLocale` returning `'it'`, plus `translate` and `i18n`.
- **Mutable state**: `hasSession`, `registered` (the credential), `viewer`, `analyticsConsentChoice` and `analyticsGuestConsentEnabled`. `beforeEach` resets all of them and calls `vi.clearAllMocks()`.
- **`signIn(token)`**: registers a credential that holds a session. Its `authorize` writes `Authorization: Bearer <token>`, or nothing when the token is empty (cookie mode). It also exposes the `noteActivity` spy.
- **`makeConfig(headers)`**: builds a minimal `InternalAxiosRequestConfig` stub with `asStub`.
- **Test groups**:
  - `onRequest`:
    - the bearer token is attached, and omitted when anonymous or when the credential has no token
    - `Accept-Language` is always sent, anonymous or not
    - the same config object is returned
    - activity is counted, except for requests with `Session-Passive`
    - `_askedBy` is stamped with the viewer id on first send, kept on a replay, and absent for guests
    - the `Analytics-Consent` matrix is covered (see Notes)
  - `onRequest in cookie mode`: no `Authorization` header is sent, and no consent "yes" is added.
  - `onRequestReject`: a setup error is rejected untouched.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to build partial config and error objects.
- `src/infrastructure/utils/logger.ts` and `tests/unit/app/forget-viewer-queries.spec.ts` are graph neighbors. This file doesn't import or reference either one directly.
- Targets `src/infrastructure/http/interceptors.ts`, and relies on the `SessionCredential` type from `@/infrastructure/session`.

## Notes
- The `translate` mock is required. `onResponseReject` uses it to build the 401 message, so without it the module throws before the refresh logic runs.
- `Analytics-Consent` rules the tests encode:
  - Anonymous, flag on, granted: `'true'`.
  - Anonymous, flag on, denied: `'false'`.
  - Flag on, unknown: header omitted.
  - Flag off: header omitted, whether granted or denied.
  - Signed in, denied: `'false'`, in both token and cookie modes.
  - Signed in, stale granted choice: header omitted, because the account's stored preference wins.
- The `Bearer ` prefix is required: the backend splits on a space and takes index 1. Anonymous requests must omit the header entirely rather than send `Bearer undefined`.

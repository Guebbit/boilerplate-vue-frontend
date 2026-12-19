---
source: tests/unit/infrastructure/http/http-request.spec.ts
generated_at: 2026-12-19T04:40:55.059788+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-request.spec.ts

## Purpose
Unit tests for the request interceptors (`onRequest`, `onRequestReject`) in the HTTP infrastructure's `interceptors.ts`. They check that every outgoing request gets the bearer token (via the session credential), the active `Accept-Language`, and the guest `Analytics-Consent` header when it applies. The file's header comment explains why these matter: a missing token looks like a logout to the API, and a missing language serves the fallback locale.

## Key elements
- **Module mocks** (set up before the dynamic `await import` of the interceptors):
  - `@/infrastructure/session` is mocked with `useSessionStore` (a `viewer` getter) and `sessionCredential()`.
  - `pinia`'s `storeToRefs` is mocked to return the `hasSession` ref.
  - The analytics-consent module under `src/infrastructure/` is mocked with the consent store `choice` and `isAnalyticsConsentEnabled`.
  - `@/i18n` is mocked with `getCurrentLocale` returning `'it'`, plus `translate` and `i18n`.
- **Mutable test state**: `hasSession`, `registered` (the credential), `viewer`, `analyticsConsentChoice`, and `analyticsGuestConsentEnabled`. `beforeEach` resets all of them and calls `vi.clearAllMocks()`.
- **`signIn(token)`**: registers a stub `SessionCredential` that has a session. It writes `Authorization: Bearer <token>` unless the token is empty, which simulates cookie mode.
- **`makeConfig(headers)`**: builds a minimal `InternalAxiosRequestConfig` with `asStub`.
- **`noteActivity`**: a spy for the credential's activity hook.
- **Test groups**:
  - `onRequest`:
    - `Bearer` header present or absent.
    - `Accept-Language` is always `'it'`, including for anonymous users.
    - The same config object is returned.
    - The `_askedBy` viewer stamp is set, kept on a replay, and absent for guests.
    - `noteActivity` is called for a normal request but not for a request with `Session-Passive: true`.
    - The `Analytics-Consent` matrix.
  - `onRequest in cookie mode`: no `Authorization` header is sent, and no consent "yes" is added.
  - `onRequestReject`: rejects with the same error it was given.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build typed partial configs and errors.
- The header comment points to a module-level `session-refresh.spec.ts`, which drives the real interceptor chain against MSW to cover the refresh-exclusion list.
- `src/infrastructure/utils/logger.ts` and `tests/unit/app/forget-viewer-queries.spec.ts` are graph neighbors, but this file doesn't reference either directly.

## Notes
- `Analytics-Consent` rules the tests encode:
  - A guest who granted consent gets `'true'`, but only if consent is enabled.
  - A denial sends `'false'` for guests and for signed-in callers in either credential mode.
  - Unknown consent, or the feature being off, sends nothing.
  - A signed-in caller never gets a "yes" from a stale guest `granted` choice.
- `translate` must stay in the `@/i18n` mock. `onResponseReject` uses it to build the 401 message, so without it the import path would throw before the refresh logic runs.
- The `Bearer ` prefix matters because the backend splits on a space. A missing header is deliberate, because `Bearer undefined` is malformed.

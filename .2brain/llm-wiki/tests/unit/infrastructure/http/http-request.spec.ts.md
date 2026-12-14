---
source: tests/unit/infrastructure/http/http-request.spec.ts
generated_at: 2026-12-14T09:04:08.490796+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-request.spec.ts

## Purpose
Unit tests for the request-side interceptors (`onRequest`, `onRequestReject`) in `src/infrastructure/http/interceptors.ts`. They check that every outgoing request gets the right bearer token (via the session credential), the active language, a viewer stamp, and, where applicable, the `Analytics-Consent` header. The file's header says the refresh-exclusion list is covered elsewhere, in `src/modules/<name>/tests/session-refresh.spec.ts`, which runs the real interceptor chain against MSW.

## Key elements
- **Mocks (set up before the dynamic import):**
  - `@/infrastructure/session` is mocked to provide `useSessionStore` (a `viewer` getter) and `sessionCredential`.
  - `pinia`'s `storeToRefs` is mocked to return the `hasSession` ref.
  - `@/infrastructure/analytics-consent.ts` (`src/infrastructure/analytics-consent.ts`) is mocked with a mutable `choice` and an `isAnalyticsConsentEnabled` flag.
  - `@/i18n` is mocked so the locale is `'it'`. `translate` is needed because `onResponseReject` calls it to build the 401 message.
- **`signIn(token)`:** registers a stub `SessionCredential` that holds a session. It writes `Authorization: Bearer <token>` only when the token is non-empty. An empty token simulates cookie mode. The stub also exposes the `noteActivity` spy.
- **`makeConfig(headers)`:** builds a minimal `InternalAxiosRequestConfig` through `asStub`.
- **`beforeEach`:** resets the session, viewer, credential, consent state and mocks.
- **`describe('onRequest')`** covers:
  - activity counting: a signed-in request counts, one with `Session-Passive: true` does not;
  - the bearer token, with the `Bearer ` prefix, and no `Authorization` header when anonymous or when the credential has no token;
  - `Accept-Language` sent always, including when anonymous;
  - the same config object is returned;
  - the `_askedBy` stamp is the viewer id, a replay keeps its original stamp, and a guest gets none;
  - `Analytics-Consent` is `'true'` or `'false'` depending on the flag and the choice (granted, denied, unknown);
  - a signed-in caller never gets a "yes", even with a stale granted cookie. A signed-in caller who denied still gets `'false'`, in either credential mode.
- **`describe('onRequest in cookie mode')`:** no `Authorization` header, and no consent "yes" for a signed-in caller.
- **`describe('onRequestReject')`:** a setup failure is rejected with the same error object.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to build partial config and error objects.
- `src/infrastructure/utils/logger.ts` and `tests/unit/app/forget-viewer-queries.spec.ts` are graph neighbors, but this spec makes no direct reference to either.

## Notes
- The interceptors are loaded with top-level `await import(...)` so the `vi.mock` calls apply first. `vi.hoisted` holds the mutable `registered` and `viewer` values that the mock factories read.
- The comments in the tests give the reasoning behind the header rules:
  - The `Bearer ` prefix is required because the backend splits on a space and takes index 1.
  - The header must be absent rather than `Bearer undefined`, which some servers answer with a 400.
  - The language is not tied to authentication, so logged-out visitors are not served the fallback locale.
- For a signed-in caller, the account's stored preference is authoritative over a leftover guest-cookie choice. The spec points to `onRequest`'s own docblock for the reason.

---
source: tests/unit/infrastructure/http/http-request.spec.ts
source_sha256: 0ff8405c57b5ee86524cf9dd5cb99dd59bcc3d83719078e06729b855a894071b
context_sha256: e79411de353296116c9afed31130912461620dd08d0e26309b4759960b6e6af0
generated_at: 2026-12-19T06:37:53.482069+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-request.spec.ts

## Purpose
Unit tests for the request interceptors (`onRequest`, `onRequestReject`) in `src/infrastructure/http/interceptors.ts`. They check that every outgoing request gets the session credential's bearer token, the active language, and (when applicable) the `Analytics-Consent` header. The file's header explains why this matters: a missing token makes the API treat the user as signed out, and a missing language serves the fallback locale.

## Key elements
- **Mocks** (set up before the dynamic import of the interceptors):
  - `@/infrastructure/session` is mocked with `useSessionStore` (exposes `viewer`) and `sessionCredential` (returns the registered credential).
  - `pinia`'s `storeToRefs` is overridden to return the `hasSession` ref.
  - `src/infrastructure/analytics-consent.ts` is mocked with `useAnalyticsConsentStore().choice` and `isAnalyticsConsentEnabled`.
  - `@/i18n` is mocked with `getCurrentLocale` returning `'it'`, plus `translate` and `i18n`.
- **`signIn(token)`** registers a fake `SessionCredential` and sets `hasSession`. Its `authorize` adds `Authorization: Bearer <token>`, or nothing for an empty token (cookie mode). It also supplies `noteActivity`, a `vi.fn()`.
- **`makeConfig(headers)`** builds a stub `InternalAxiosRequestConfig` with `asStub`.
- **`describe('onRequest')`** covers:
  - Activity counting: a signed-in request counts, and one with `Session-Passive: true` does not.
  - Bearer token attached when authenticated, and no `Authorization` header when anonymous or when the credential has no token.
  - `Accept-Language` is always sent, including when anonymous.
  - The same config object is returned.
  - The `_askedBy` stamp is set to the current viewer id, kept on a replay, and absent for a guest.
  - The `Analytics-Consent` matrix:
    - `'true'` for an anonymous user who granted consent while the feature flag is on.
    - `'false'` when the user denied, whether guest or signed in, in either credential mode.
    - Omitted when the flag is off or consent is unknown.
    - Never `'true'` for a signed-in caller, even with a stale granted choice.
- **`describe('onRequest in cookie mode')`** checks that no `Authorization` header is sent and that no consent "yes" is added.
- **`describe('onRequestReject')`** checks that the error is rejected unchanged.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to build partial config and error objects.
- `src/infrastructure/utils/logger.ts` is a graph neighbor, but this file doesn't reference it.
- `tests/unit/app/forget-viewer-queries.spec.ts` is a neighbor, but this file doesn't reference it. The `_askedBy` stamp tested here is the kind of per-viewer marker such a spec could relate to.
- Session-refresh exclusions aren't tested here. The header says a separate session-refresh spec covers them against MSW.

## Notes
- The interceptors are loaded with a top-level `await import(...)` after the `vi.mock` calls, so the mocks are in place first.
- The `@/i18n` mock must include `translate`. `onResponseReject` calls it to build the 401 message, and a mock without it would throw before the refresh logic is reached.
- `beforeEach` resets all mutable state (`hasSession`, the registered credential, the viewer, consent choice and flag) and calls `vi.clearAllMocks()`.
- The `Bearer ` prefix is required because the backend splits the header on a space and takes index 1.
- The `Authorization` header must be absent, not `Bearer undefined`.

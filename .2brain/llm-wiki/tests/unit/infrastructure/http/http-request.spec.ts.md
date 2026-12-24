---
source: tests/unit/infrastructure/http/http-request.spec.ts
source_sha256: 0ff8405c57b5ee86524cf9dd5cb99dd59bcc3d83719078e06729b855a894071b
context_sha256: e79411de353296116c9afed31130912461620dd08d0e26309b4759960b6e6af0
generated_at: 2026-12-24T23:29:05.066409+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-request.spec.ts

## Purpose
Unit tests for the request interceptor (`onRequest` and `onRequestReject`) of the HTTP layer. They check that each outgoing request gets the session credential's bearer token, the active language, an `Analytics-Consent` header where it applies, and a viewer stamp. They also check that setup failures are forwarded unchanged.

## Key elements
- **Mocks** (set up before the dynamic import of the interceptors):
  - `@/infrastructure/session` is mocked. `useSessionStore().viewer` reads the hoisted `viewer` value, and `sessionCredential()` returns the hoisted `registered` credential.
  - `pinia`'s `storeToRefs` is overridden to return the `hasSession` ref.
  - The analytics-consent module (`src/infrastructure/analytics-consent.ts`) is mocked. `useAnalyticsConsentStore().choice` reads `analyticsConsentChoice`, and `isAnalyticsConsentEnabled()` reads `analyticsGuestConsentEnabled`.
  - `@/i18n` is mocked. `getCurrentLocale` returns `'it'`, and `translate` is included because `onResponseReject` calls it.
- **`signIn(token)`**: registers a fake `SessionCredential` that holds a session. Its `authorize` adds `Authorization: Bearer <token>`, or adds nothing when the token is empty (cookie mode). It also exposes the `noteActivity` spy.
- **`makeConfig(headers)`**: builds a minimal `InternalAxiosRequestConfig` stub with `asStub`.
- **`beforeEach`**: resets the session, viewer, consent state and all mocks.
- **`describe('onRequest')`** covers:
  - activity counting, where a request with `Session-Passive: true` is not counted;
  - the bearer token, which is attached when signed in and omitted when anonymous or when the credential has no token;
  - `Accept-Language`, which is always sent, including when anonymous;
  - the interceptor returning the same config object it was given;
  - the `_askedBy` viewer stamp, which is set on first send, kept on a replay and absent for guests;
  - the `Analytics-Consent` matrix, described under Notes.
- **`describe('onRequest in cookie mode')`**: with an empty-token credential, no `Authorization` header is sent and no consent "yes" is added.
- **`describe('onRequestReject')`**: rejects with the same error it was given.

## Relationships
- `tests/support/stub.ts` supplies `asStub`, which builds the partial config and error objects.
- The header comment says the refresh-exclusion list is tested separately in a module-level session-refresh spec. That spec drives the real interceptor chain against MSW.
- `src/infrastructure/utils/logger.ts` and `tests/unit/app/forget-viewer-queries.spec.ts` are graph neighbors, but this file doesn't reference either directly.

## Notes
- The interceptors are imported with top-level `await import(...)` after the `vi.mock` calls. `registered` and `viewer` use `vi.hoisted` so the mock factories can reach them.
- `Analytics-Consent` rules, as tested:
  - A guest with the flag on gets `'true'` when granted and `'false'` when denied.
  - No header is sent when consent is unknown or when the flag is off.
  - A signed-in caller who denied gets `'false'` in both credential modes.
  - A signed-in caller never gets a `'true'`, even with a stale granted guest choice.
- The `Bearer ` prefix is asserted because the backend splits on a space and takes index 1.
- An absent `Authorization` header is expected, not `Bearer undefined`, because some servers answer a malformed credential with 400.

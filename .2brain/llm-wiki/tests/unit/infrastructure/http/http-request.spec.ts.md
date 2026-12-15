---
source: tests/unit/infrastructure/http/http-request.spec.ts
generated_at: 2026-12-14T12:19:15.375837+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/http-request.spec.ts

## Purpose
Unit tests for the request interceptors (`onRequest`, `onRequestReject`) in `src/infrastructure/http/interceptors.ts`. They check that every outgoing request gets the bearer token (via the session credential), the active language, and, where it applies, the `Analytics-Consent` header. The file's header comment says a failure of the token or language would cause silent, hard-to-notice breakage. The refresh-exclusion list is covered elsewhere, in `src/modules/<name>/tests/session-refresh.spec.ts`.

## Key elements
- **Mocks** (set up before the dynamic `await import` of the interceptors):
  - `@/infrastructure/session` is mocked with `useSessionStore` (returns a controllable `viewer`) and `sessionCredential` (returns the `registered` credential).
  - `pinia`'s `storeToRefs` is mocked to return the `hasSession` ref.
  - `@/infrastructure/analytics-consent.ts` (`src/infrastructure/analytics-consent.ts`) is mocked with a per-test `choice` and an enabled flag.
  - `@/i18n` is mocked with locale `'it'` plus `translate` and `i18n`.
- **`signIn(token)`**: registers a fake `SessionCredential` that holds a session. It writes `Authorization: Bearer <token>` unless the token is empty, which simulates cookie mode. Its `noteActivity` is a `vi.fn()`.
- **`makeConfig(headers)`**: builds a stub `InternalAxiosRequestConfig` with `asStub`.
- **`beforeEach`**: resets session, viewer, consent state and mocks.
- **`describe('onRequest')`** covers:
  - Activity counting: a signed-in request counts as the person acting, and one with `Session-Passive: true` does not.
  - Bearer token attached when authenticated, and no `Authorization` header when anonymous or when the credential has no token.
  - `Accept-Language` is always `'it'`, including for anonymous callers.
  - The same config object is returned.
  - `_askedBy` is stamped with the viewer id on first send, kept on a replay, and absent for a guest.
  - `Analytics-Consent` matrix:
    - `true` only for an anonymous caller with the flag on and consent granted.
    - `false` when the caller denied, signed in or not, in either credential mode.
    - Omitted when the flag is off or consent is unknown.
    - Never `true` for a signed-in caller, even with a stale granted cookie.
- **`describe('onRequest in cookie mode')`**: no `Authorization` header, and still no consent "yes" for a signed-in caller.
- **`describe('onRequestReject')`**: a setup error is rejected untouched, with the same error object.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build partial config and error stubs.
- Tests `src/infrastructure/http/interceptors.ts`, along with the session, analytics-consent and i18n modules it depends on, which are all mocked here.
- `src/infrastructure/utils/logger.ts` and `tests/unit/app/forget-viewer-queries.spec.ts` are graph neighbors. This file does not import or reference either one.

## Notes
- The interceptors module is loaded with a top-level `await import(...)` after the `vi.mock` calls, so the mocks are in place first.
- The `@/i18n` mock must provide `translate`, because `onResponseReject` uses it to build the 401 message and would throw without it.
- Several tests carry inline comments that explain the reasoning. Two examples: the `Bearer ` prefix is required because the backend splits on a space, and the header must be absent rather than `Bearer undefined`.
- Despite the file name `http-request.spec.ts`, it tests only the request side.

---
source: src/modules/account/tests/session-credential.spec.ts
source_sha256: 95e86b44e3ae69fbbe0dc9988a6f3cb1f714f5c7bbbba4c531ad1e6bf01489c3
context_sha256: 91a71da409d31069b6c200be3a660bb8aff38c9bc93cf840c3ab765409c27f9f
generated_at: 2026-12-14T10:29:15.167462+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/session-credential.spec.ts

## Purpose
Vitest spec for the `session` credential that the `account` module hands to the shell. The shell's interceptors and route guard delegate to this credential. The tests use the real credential store, with no transport or HTTP mocking.

## Key elements
- `credential`: alias for `accountModule.session`, the object under test (the same one `main.ts` registers for the shell).
- `outgoing()`: helper that returns an empty `AxiosHeaders`, standing in for an outgoing request's headers.
- `beforeEach`: installs a fresh Pinia (`setActivePinia(createPinia())`), so each test starts with clean store state.
- Tests in `describe('the account session credential')`:
  - **Bearer token:** after `setAccessToken('tok-123')`, `authorize(headers)` sets `Authorization` to `Bearer tok-123`.
  - **Cookie mode:** with `mode = 'cookie'` and `startCookieSession()` called, `authorize` adds no `Authorization` header, because the browser carries the session cookie. `hasSession()` is `true`.
  - **Session presence:** `hasSession()` is `false` initially and `true` once an access token is set.

## Relationships
- `src/modules/account/module.ts`: provides the default export `accountModule`. The spec exercises its `session` member, specifically `authorize(headers)` and `hasSession()`.
- `src/modules/account/stores/credential.ts`: provides `useCredentialStore`. The spec uses its `setAccessToken`, `startCookieSession` and `mode` to set up state. The credential reads that state.

## Notes
- The credential store is real, not mocked. Only the transport is left out, since it isn't needed.
- Cookie mode requires both setting `mode = 'cookie'` and calling `startCookieSession()`.

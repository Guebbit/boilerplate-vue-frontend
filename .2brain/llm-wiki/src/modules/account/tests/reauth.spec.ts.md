---
source: src/modules/account/tests/reauth.spec.ts
source_sha256: 2440ac72524fe3baf04687e76dd20e243cace639cd9989b94e264909a92eb7a5
context_sha256: b5f420f09d02d16a91ef667cd82b2b47107db8ad216d49fb841f0d65908ecf36
generated_at: 2026-12-14T10:28:42.288164+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/reauth.spec.ts

## Purpose
Vitest spec for `useReauthStore` and its helpers in `src/modules/account/stores/reauth.ts`, the step-up re-proof flow. It verifies that a successful proof adopts the re-minted token into the credential store, that a refusal leaves the old token untouched, and that a token is never adopted for a different person. Only the `@api` module is mocked, at the network boundary.

## Key elements
- `reauthMock`, `getReauthMethodsMock`, `sendReauthCodeMock`: untyped `vi.fn()` mocks, deliberately untyped because the fixtures use shapes the generated types reject. They back the mocked `@api` exports `reauth`, `getReauthMethods` and `sendReauthCode`.
- `vi.mock('@api', ...)`: replaces those three API functions with thin wrappers around the mocks. The ESLint `no-unsafe-return` rule is disabled on each wrapper.
- Dynamic imports after the mocks: `reauthMethods`, `sendReauthCode` and `useReauthStore` from `src/modules/account/stores/reauth.ts`, `useSessionStore` from `src/infrastructure/session.ts`, and `useCredentialStore` from `src/modules/account/stores/credential.ts`.
- `beforeEach`: sets a fresh Pinia and clears all mocks.
- `describe('reauth')`:
  - On success, `reauthing` is `true` while the call is pending and the API is called with the given body. Afterwards `accessToken` is `'fresh'` and `reauthing` is `false`.
  - On a rejected call (`401`), `reauthing` returns to `false` and the existing `'token'` is kept.
- `describe('reauth when the person changes while the proof is out')`: viewer A starts a reauth, and the viewer and token are switched to B before the response resolves. The promise rejects with `REAUTH_VIEWER_CHANGED`, B's token `'b-token'` stays, and `reauthing` is `false`.
- `describe('reauthMethods and sendReauthCode')`:
  - `reauthMethods()` returns the server's list (`['email']`).
  - `sendReauthCode()` calls the API with `'email'` and resolves to the server's `resendAfter` (`30`).

## Relationships
- `tests/support/unit/orval-fixture-schema.ts`: supplies `contractResponse(schema, overrides)`, which builds mock API responses from the generated `schemas` (`ReauthResponse`, `GetReauthMethodsResponse`, `SendReauthCodeResponse`) in `@api/schemas`.
- It exercises the real `reauth` store, the credential store and the session store. Only `@api` is replaced.

## Notes
- The store and the other stores must be imported with top-level `await import(...)` after `vi.mock`, so the mocked `@api` is in place.
- The tests return promises instead of using `async`/`await`.
- `sendReauthCode()` is called with no argument yet the API receives `'email'`. The test does not show where that default comes from.

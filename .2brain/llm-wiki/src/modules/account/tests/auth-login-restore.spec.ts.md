---
source: src/modules/account/tests/auth-login-restore.spec.ts
generated_at: 2026-12-14T10:17:31.117672+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-login-restore.spec.ts

## Purpose
Vitest spec for the deletion-grace branch of sign-in. When an account is pending deletion, `login()` resolves with a `deletion-pending` outcome and issues no session. The deletion-restore store then holds the offer and redeems it, adopting the session only at that point. It uses the same transport mock approach as `auth-login-mfa.spec.ts`.

## Key elements
- `responses` — a per-test map of `"METHOD /url"` to canned response, reset in `beforeEach`. The defaults are a `DELETION_PENDING` login answer, `{ token: 'restored-jwt' }` for the restore call, and an `accountView` for `GET /account`.
- `vi.mock('@/infrastructure/http')` — replaces `orvalMutator` with a function that looks up `responses` and runs the result through `parseOrvalFixture`.
- `requestedUrls()` — lists the URLs the mocked transport received, in call order.
- `DELETION_PENDING` — the fixture answer (`deletionPending`, `challenge`, `expiresAt`, `purgeAt`).
- `openOffer(remember)` — signs in, asserts the outcome is `deletion-pending`, then calls `useAccountDeletionRestoreStore().begin(outcome, remember)`, as `Login.vue` does.
- `describe('login — the deletion-pending branch')` — checks that `login()` resolves with `{ kind: 'deletion-pending', challenge, expiresAt, purgeAt }`, that only `/account/login` is requested, and that `isAuth` stays `false`.
- `describe('the deletion-restore store')` covers these cases:
  - `restoreAndSignIn()` posts to `/account/login/restore`, sets `accessToken` to `restored-jwt`, sets `isAuth` to `true`, and clears `pending`.
  - A ticked remember-me box sends `{ challenge, remember: 'long' }`, validated with `contractRequest(schemas.LoginRestoreBody, …)`.
  - `beginOAuth({ purgeAt, expiresAt })` sends no `challenge`, because an OAuth claim check is a cookie.
  - With no offer, `restoreAndSignIn()` rejects with `NO_ACTIVE_RESTORE`.
  - If the API rejects the restore with a 401, the offer stays in `pending` and `isAuth` stays `false`.

## Relationships
- `src/infrastructure/http/index.ts` — its `orvalMutator` is mocked, so no real HTTP happens.
- `src/modules/account/stores/auth.ts` — `useAccountAuthStore().login` is the entry point under test.
- `src/modules/account/stores/deletion-restore.ts` — `useAccountDeletionRestoreStore` (`begin`, `beginOAuth`, `restoreAndSignIn`, `pending`) is the main subject.
- `src/modules/account/stores/credential.ts` — `useCredentialStore().accessToken` is read to confirm the restored token was adopted.
- `tests/support/unit/wire-modules.ts` — `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/orval-fixture-schema.ts` — supplies `parseOrvalFixture`, which validates the canned responses, and `contractRequest`, which validates the request body.
- `tests/support/unit/account-view.ts` — `accountView()` builds the `GET /account` fixture.

## Notes
- Each test creates a fresh Pinia and calls `vi.clearAllMocks()` in `beforeEach`.
- Tests return promise chains rather than using `async`/`await`.
- Session assertions use `useSessionStore().isAuth`, imported from `@/infrastructure/session.ts`.
- The failure test sets the restore response to a rejected promise. The mock passes that value through `parseOrvalFixture`, so the test relies on that rejection propagating.

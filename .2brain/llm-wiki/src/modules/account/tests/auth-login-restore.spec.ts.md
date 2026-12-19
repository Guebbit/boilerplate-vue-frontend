---
source: src/modules/account/tests/auth-login-restore.spec.ts
source_sha256: 41794d406e0f182c9c460ba66097f5c3739ebd54a0dadd3ff25b4351eb146f0e
context_sha256: bf6c52d286fb283664d48b9daaf443560e6b570ac11cbb4f2d9b9bd52dde2987
generated_at: 2026-12-19T06:13:48.258993+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/auth-login-restore.spec.ts

## Purpose
Vitest spec for the deletion-grace branch of sign-in. When an account is pending deletion, `login()` resolves with a `deletion-pending` outcome and issues no session. The deletion-restore store holds that offer and redeems it, and only then is the session adopted. It uses the same transport-mock approach as `auth-login-mfa.spec.ts`.

## Key elements
- `responses`: a per-test map of canned responses, keyed by `METHOD /url`. `beforeEach` resets it with a fresh Pinia and cleared mocks. The defaults are:
  - `POST /account/login` returns the `DELETION_PENDING` payload.
  - `POST /account/login/restore` returns `{ token: 'restored-jwt' }`.
  - `GET /account` returns an `accountView(...)`.
- `vi.mock('@/infrastructure/http')`: replaces `orvalMutator`. It looks up `responses[key]` and passes it through `parseOrvalFixture` to validate it.
- `requestedUrls()`: returns the URLs the mocked transport received, in call order.
- `DELETION_PENDING`: a fixture with `deletionPending`, `challenge`, `expiresAt` and `purgeAt`.
- `openOffer(remember)`: logs in and calls `useAccountDeletionRestoreStore().begin(outcome, remember)`, as `Login.vue` does. It throws if the outcome isn't `deletion-pending`.
- Test `login — the deletion-pending branch`: checks that the outcome is `{ kind: 'deletion-pending', challenge, expiresAt, purgeAt }`. It also checks that only `/account/login` was requested and that the session is not authenticated.
- Tests in `the deletion-restore store`:
  - `restoreAndSignIn()` posts to `/account/login/restore`, stores the `restored-jwt` access token and authenticates the session. It also clears `pending`.
  - With remember-me ticked, the request body (checked via `contractRequest`) is `{ challenge, remember: 'long' }`.
  - For an OAuth offer started with `beginOAuth`, no `challenge` is sent, because the claim check is a cookie.
  - With no offer, `restoreAndSignIn()` rejects with `NO_ACTIVE_RESTORE`.
  - If the API refuses the claim check with a 401, `pending` is kept, so the visitor sees why, and the session stays unauthenticated.

## Relationships
- `src/modules/account/stores/auth.ts`: provides `useAccountAuthStore().login`, which produces the `deletion-pending` outcome.
- `src/modules/account/stores/deletion-restore.ts`: provides `useAccountDeletionRestoreStore` (`begin`, `beginOAuth`, `restoreAndSignIn`, `pending`). This is the main store under test.
- `src/modules/account/stores/credential.ts`: `useCredentialStore().accessToken` is checked after a restore.
- `src/infrastructure/http/index.ts`: its `orvalMutator` is mocked, and its calls are inspected.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time.
- `tests/support/unit/orval-fixture-schema.ts`: `parseOrvalFixture` validates the canned responses, and `contractRequest` validates the request body.
- `tests/support/unit/account-view.ts`: `accountView` builds the `GET /account` fixture.

## Notes
- The refusal test sets `responses['POST /account/login/restore']` to a rejected `Promise`, which the mock then passes through `parseOrvalFixture`. The test relies on the resulting call rejecting with the 401 error.
- Tests are written as returned promise chains rather than `async/await`.

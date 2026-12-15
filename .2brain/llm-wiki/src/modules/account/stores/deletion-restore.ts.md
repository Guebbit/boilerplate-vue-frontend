---
source: src/modules/account/stores/deletion-restore.ts
source_sha256: 822c5336b26d95f3ff63d8b1517287b0e6b5315904902d5d86ee45deac74e238
context_sha256: 7be1c45e03edb5c217ad12a0fb86a822379ebfc05d0e8aca444a5eb7268fa236
generated_at: 2026-12-14T10:14:48.648733+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/deletion-restore.ts

## Purpose
Pinia store for the screen shown when a sign-in succeeds for an account that is in its deletion grace period. Instead of a session, the server issues a claim check (challenge). The store holds that offer and lets the visitor either restore the account and sign in, or discard the offer and leave the account to be erased.

## Key elements
- **`useAccountDeletionRestoreStore`**: the Pinia store (id `account-deletion-restore`, Composition API form).
- **`pending`**: ref holding the live `PendingRestore`, or `undefined` when there is no offer (reload, bookmarked URL, spent offer). Fields:
  - `challenge?`: the claim check from the sign-in.
  - `expiresAt`: when the claim check stops being accepted.
  - `purgeAt`: when the account is erased unless restored.
  - `remember?`: the "remember me" choice.
- **`loading`**: loading flag from the toolkit's `useStructureRestApi` (resource key `account-deletion-restore`, shared `queryClient`).
- **`begin(outcome, remember)`**: opens the offer from the `deletion-pending` branch of a `LoginOutcome` (password or second-step sign-in), storing the challenge, dates, and remember flag.
- **`beginOAuth({ purgeAt, expiresAt })`**: opens the offer for an OAuth sign-in. It stores only the dates, because the claim check stays in an httpOnly cookie.
- **`clear()`**: drops the offer.
- **`restoreAndSignIn()`**: calls `apiLoginRestore` with the challenge and, if `remember` is set, `RememberTier.long`. On success it:
  1. calls `useCredentialStore().adoptSession(data, remember ?? false)`;
  2. calls `useAccountProfileStore().fetchProfile(true, data.account)`;
  3. calls `clear()`.

## Relationships
- **`src/modules/account/stores/auth.ts`**: provides the `LoginOutcome` type. `begin` accepts its `deletion-pending` variant.
- **`src/modules/account/stores/credential.ts`**: `adoptSession` starts the session after a successful restore, the same way a plain login does.
- **`src/modules/account/stores/profile.ts`**: `fetchProfile` loads the profile once the session is adopted.
- **`src/modules/account/views/AccountRestoreChallenge.vue`**: the restore/leave screen that presents the offer.
- **`src/modules/account/views/Login.vue`**: a sign-in entry point that opens the offer.
- **`src/modules/account/views/OAuthCallback.vue`**: the OAuth entry point that opens the offer.
- **`src/modules/account/stores/two-factor.ts`**: the second-step sign-in is another source of the offer.
- **`src/modules/account/index.ts`** and the specs (`src/modules/account/tests/account-restore-challenge-view.spec.ts`, `src/modules/account/tests/auth-login-restore.spec.ts`, `src/modules/account/tests/oauth-callback-view.spec.ts`, `src/modules/account/tests/two-factor-store.spec.ts`) are related through the graph.

## Notes
- State is in memory only, so a reload loses the offer and `pending` is `undefined`.
- `restoreAndSignIn()` rejects with `Error('NO_ACTIVE_RESTORE')` when there is no offer. A spent or expired claim check surfaces as the API's 401.
- In the OAuth flow `challenge` and `remember` are undefined. The request is sent without a challenge, and the session is adopted with `remember` as `false`.
- `clear()` runs only after the profile fetch succeeds. On failure the offer stays in place.

---
source: src/modules/account/stores/deletion-restore.ts
source_sha256: 822c5336b26d95f3ff63d8b1517287b0e6b5315904902d5d86ee45deac74e238
context_sha256: 86918fe6e019827266ade72e8429d8e7ab81cf6b58ee421db17d053fb7d1017e
generated_at: 2026-12-29T05:59:12.102464+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/deletion-restore.ts

## Purpose
Pinia store for the screen shown when a sign-in succeeds but the account is in its deletion grace period. Instead of a session, the server issues a claim check (challenge). This store holds that offer and lets the visitor either restore the account and sign in, or leave it to be erased.

## Key elements
- **`useAccountDeletionRestoreStore`** (store id `account-deletion-restore`): the only export, built in Composition API form.
- **`PendingRestore`** (internal interface): the live offer, with `purgeAt` (when the account is erased), `expiresAt` (when the claim check stops being accepted), and optional `challenge` and `remember`.
- **`pending`**: a ref holding the current `PendingRestore`, or `undefined` when there is no offer.
- **`loading`**: the loading flag from the toolkit's `useStructureRestApi`, which is created with `resourceKey: 'account-deletion-restore'` and the shared `queryClient`.
- **`begin(outcome, remember)`**: opens the offer from the `deletion-pending` branch of a `LoginOutcome`. This covers the password and second-step sign-ins. It stores the challenge, the dates and the "remember me" choice.
- **`beginOAuth({ purgeAt, expiresAt })`**: opens the offer for an OAuth sign-in. Only the dates are stored, with no `challenge` or `remember`.
- **`clear()`**: drops the offer.
- **`restoreAndSignIn()`**: redeems the claim check through `apiLoginRestore`. It sends `RememberTier.long` if `remember` is truthy, otherwise `undefined`. On success it calls `useCredentialStore().adoptSession(data, remember ?? false)`, then `useAccountProfileStore().fetchProfile(true, data.account)`, then `clear`. The call is wrapped in `fetchAny`.

## Relationships
- **`stores/auth.ts`**: supplies the `LoginOutcome` type, which is a type-only import. `begin` takes its `deletion-pending` variant.
- **`stores/credential.ts`**: `restoreAndSignIn` calls `adoptSession` so the restored session is handled like a plain login's.
- **`stores/profile.ts`**: `restoreAndSignIn` calls `fetchProfile` after the session is adopted.
- **`@api`**: provides `loginRestore` (`POST /account/login/restore`) and `RememberTier`.
- **Views** (`Login.vue`, `TwoFactorChallenge.vue`, `OAuthCallback.vue`, `AccountRestoreChallenge.vue`): these are the doors and the restore screen the module header describes. The password step, the second step and the OAuth redirect open the offer, and the restore screen redeems or clears it. The exact call sites are not visible in this file.
- **Tests**: the neighbor specs (`auth-login-restore.spec.ts`, `account-restore-challenge-view.spec.ts` and others) cover this flow.

## Notes
- For an OAuth sign-in the claim check is in an httpOnly cookie that the backend reads. `challenge` is therefore `undefined` in the request, and no "remember me" choice exists.
- `restoreAndSignIn` rejects with `Error('NO_ACTIVE_RESTORE')` if there is no offer, for example after a reload or from a bookmarked URL. A spent or expired claim check surfaces as the API's 401.
- `pending` is not persisted. It is in-memory store state only.
- `clear` runs only after a successful profile fetch. If the restore or profile fetch fails, the offer stays in place.

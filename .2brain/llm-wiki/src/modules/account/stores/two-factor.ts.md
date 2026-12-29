---
source: src/modules/account/stores/two-factor.ts
source_sha256: d18553e8a8d72af041ab890ea08a51b77c4764f2e4e038c117adfe95c64d2b8d
context_sha256: 245dc7388dee3f2f9217eb63ba316a31b46fd48902ca4615dfd69d9d38964d28
generated_at: 2026-12-29T06:00:02.097169+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/two-factor.ts

## Purpose
Pinia store (`useAccountTwoFactorStore`, id `account-two-factor`) covering every 2FA surface in the account module: the account's armed and available methods, the enrollment flow (setup → confirm → backup codes), and the login-time challenge (send → submit). It also holds the server-driven resend cooldown in one place, because the login challenge and the enrollment panel both need it.

## Key elements
- **`useAccountTwoFactorStore`**: the only export, a Composition-API store built on `useStructureRestApi` (`loading`, `isLoading`, `fetchAny`) with `queryClient`.
- **`LoginChallenge`** (internal interface): the challenge handed off from `useAccountAuthStore().login()`'s `mfa` branch. It holds `expiresAt`, `methods`, `defaultMethod`, and the form's `remember` choice. `challenge` and `remember` are absent for an OAuth-originated challenge (`beginOAuthChallenge`), where the token travels in an httpOnly cookie.
- **State refs**:
  - `status`: a `TwoFactorStatus`, `undefined` until `fetchStatus` resolves.
  - `challenge`: the live login challenge.
  - `delivery`: the most recent code delivery.
  - `resendAvailableAt`: epoch ms at which a resend is allowed.
- **`secondsUntilResend`**: from `useCountdown(resendAvailableAt)`. It counts down from the server's `resendAfter`, never a client-invented value.
- **`trackDelivery`**: records a delivery and restarts the cooldown.
- **`applyResendCooldown`**: on a `TWO_FACTOR_RESEND_TOO_SOON` 429, it starts the countdown from the error's `retryAfter` (via `getRetryAfter`), then rethrows. It wraps `setupMethod` and `sendLoginCode`.
- **`fetchStatus`**: reads `GET /account/2fa` through `fetchAny`. It uses request tickets so a stale answer never overwrites a newer one.
- **`refetchStatusThen`**: after a write, re-reads status and profile and returns the write's value. A failed refresh is toasted via `notifyErrorMessages` and never rejects the action.
- **`refetchProfileThen`** (module-level helper): calls `useAccountProfileStore().fetchProfile(true)`, then returns the value.
- **`setupMethod(method, code?)`**: begins or restarts enrollment of a method. When the response says it delivers and has `sentTo`, `resendAfter` and `expiresAt`, it tracks the delivery. It then refetches the profile.
- **`sendMethodCode(method)`**: sends a code for an already-armed delivered method, tracks the delivery, and applies the 429 cooldown.
- Other imported API calls cover confirm, remove, disable, regenerate backup codes, login send and login submit (`apiConfirmTwoFactorMethod`, `apiRemoveTwoFactorMethod`, `apiDisableTwoFactor`, `apiRegenerateBackupCodes`, `apiSendTwoFactorCode`, `apiLoginTwoFactor`). Their wrapper actions are in the part of the file not shown here.

## Relationships
- **`stores/auth.ts`**: supplies the `LoginOutcome` type and the `mfa` hand-off that sets `challenge`.
- **`stores/profile.ts`**: `fetchProfile(true)` is called after every 2FA write so the profile and its ETag stay fresh.
- **`stores/credential.ts`** and **`stores/deletion-restore.ts`**: imported by this store (`useCredentialStore`, `useAccountDeletionRestoreStore`).
- **`composables/use-countdown.ts`**: provides the ticking `secondsLeft` for the resend cooldown.
- **UI consumers**:
  - `components/TwoFactorEnroll.vue` calls `setupMethod` and holds the returned TOTP secret in a component-local ref.
  - `ProfileTwoFactor.vue`, `ReauthDialog.vue`, `views/Login.vue` and `views/OAuthCallback.vue` are graph neighbors and consumers of the 2FA flows.
- **Tests**: `two-factor-store.spec.ts`, `two-factor-challenge-view.spec.ts`, `login-refusal.spec.ts` and `oauth-callback-view.spec.ts`.
- **Infrastructure**: `useSessionStore` (viewer id for the setup key), `createRequestTickets`, `useResetOnViewerChange`, `getRetryAfter` and `notifyErrorMessages`.

## Notes
- **No secrets in the store**: the setup secret is not kept here. The query defaults `['account-two-factor', 'any']` set `gcTime: 0`, so the cache drops keyed answers once they are handed out.
- **`forced: true`**: keyed `fetchAny` calls are writes that borrow a key only for the loading flag. They use `forced: true` because the toolkit would otherwise treat a keyed read as fresh for an hour and skip the API.
- **Write-then-refresh**: the write's result is returned even when the refresh fails, so a confirm still shows its backup codes and a regenerate is not retried into a second set.
- **Server-driven cooldown**: the cooldown is always derived from server values (`resendAfter` or a 429's `retryAfter`).
- **Store design**: it is deliberately one store rather than three, and follows the `stores/sessions.ts` pattern of plain refs and actions that re-read from the server.

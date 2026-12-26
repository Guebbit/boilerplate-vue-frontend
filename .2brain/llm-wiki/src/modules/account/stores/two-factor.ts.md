---
source: src/modules/account/stores/two-factor.ts
source_sha256: 42f1d87384fac77be15e2b40a3a050884aaaab53d24cdcf435130890969ad753
context_sha256: 42384867fc611313fda80a8834335fda493a132a1ae1a11938c18e953eb1c70f
generated_at: 2026-12-24T23:33:39.909625+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/two-factor.ts

## Purpose
Pinia store (`useAccountTwoFactorStore`, id `account-two-factor`) covering every 2FA surface: the account's armed and available methods, the enrollment flow (setup, confirm, backup codes), and the login-time challenge (send, submit). It also holds the server-driven `resendAfter` cooldown, so the login challenge and the enrollment panel share one countdown.

## Key elements
- **`useAccountTwoFactorStore`**: the only export visible here, written in Composition API form. It follows the `src/modules/account/stores/sessions.ts` pattern of plain refs and actions that re-read from the server instead of patching state locally.
- **State refs**:
  - `status`: a `TwoFactorStatus`, `undefined` until `fetchStatus` resolves.
  - `challenge`: the live `LoginChallenge`.
  - `delivery`: the most recent code delivery, from either a login send or an enrollment send.
  - `resendAvailableAt`: epoch ms that the cooldown counts down to.
- **`secondsUntilResend`**: `secondsLeft` from `useCountdown(resendAvailableAt)`.
- **`LoginChallenge`** (internal interface): `challenge?`, `expiresAt`, `methods`, `defaultMethod?` and `remember?`. `challenge` and `remember` are absent for OAuth-originated challenges (see `beginOAuthChallenge`). The token travels in an httpOnly cookie, and OAuth has no "remember me" checkbox.
- **`trackDelivery`**: records a delivery and starts the cooldown from its `resendAfter`.
- **`applyResendCooldown`**: wraps a promise. If it fails with a `TWO_FACTOR_RESEND_TOO_SOON` 429, it starts the cooldown from that error's `retryAfter` and then rethrows.
- **`fetchStatus`**: reads `GET /account/2fa` through `fetchAny`. It uses request tickets (`createRequestTickets`), so a stale response never overwrites a newer one.
- **`refetchStatusThen`**: after a write, re-reads the status and the profile. If that refresh fails, it toasts the error and still returns the write's value.
- **`refetchProfileThen`** (module-level helper): calls `useAccountProfileStore().fetchProfile(true)` and then returns the given value.
- **`setupMethod(method, code?)`**: begins or restarts enrollment of a method.
  - It tracks the delivery when the response says `delivers`.
  - It refetches the profile.
  - It returns the setup payload, which can carry the TOTP secret.
  - The store never caches that payload. `TwoFactorEnroll.vue` keeps it in a component-local ref.
- **`sendMethodCode(method)`**: mails a code for an armed delivered method, so the user can prove themselves without spending a backup code. It tracks the delivery.
- **Confirm and later actions**: the file is cut off partway through the `confirmTwoFactorMethod` wrapper. The imports also name `removeTwoFactorMethod`, `disableTwoFactor`, `regenerateBackupCodes`, `sendTwoFactorCode` and `loginTwoFactor`. `submitLoginCode` and `sendLoginCode` are mentioned in comments.

## Relationships
- **Views and components**:
  - `TwoFactorEnroll.vue` holds the setup payload locally.
  - `ProfileTwoFactor.vue`, `TwoFactorChallenge.vue`, `Login.vue`, `OAuthCallback.vue` and `ReauthDialog.vue` are related neighbors.
  - Only the `TwoFactorEnroll.vue` interaction is explicit in the visible code.
- **`src/modules/account/stores/auth.ts`**: `login()`'s `mfa` branch hands off the challenge. The store imports the `LoginOutcome` type from it.
- **`src/modules/account/stores/profile.ts`**: `fetchProfile(true)` is called after every write.
- **`src/modules/account/stores/credential.ts`** and **`src/modules/account/stores/deletion-restore.ts`**: both are imported, but the visible part of the file doesn't show how they are used.
- **`src/modules/account/composables/use-countdown.ts`**: supplies `secondsLeft` for the resend cooldown.
- **Infrastructure and API**: it uses:
  - `@api` for the 2FA calls;
  - `useSessionStore` for the viewer id in request keys;
  - `useStructureRestApi` and `queryClient` from the toolkit;
  - `createRequestTickets` and `useResetOnViewerChange`;
  - `getRetryAfter` and `ERROR_CODES`;
  - `notifyErrorMessages`.
- **Tests**: `two-factor-store.spec.ts`, `two-factor-challenge-view.spec.ts` and `oauth-callback-view.spec.ts`.

## Notes
- The keyed `fetchAny` calls in `setupMethod` and `sendMethodCode` are writes that borrow a key only for their loading flag. They pass `forced: true` because the toolkit caches keyed reads for an hour, and without it a repeat call would be served from cache and never reach the API.
- The cooldown always comes from the server's `resendAfter` or `retryAfter`. The client never makes up its own, so it can't disagree with the rate limiter.
- The 2FA writes invalidate the `/account` ETag. Refetching the profile afterwards restores the tag, so the profile's next save is still checked.
- A failed post-write refresh is toasted and never rejects the action. The write already happened, and a retry could mint a second set of backup codes and send a second mail.
- The `useStructureRestApi` JSDoc block is duplicated in the source.

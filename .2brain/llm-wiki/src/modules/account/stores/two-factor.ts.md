---
source: src/modules/account/stores/two-factor.ts
source_sha256: 688b2b8540302e5224efea4502c6a535e924f20512fa775a9489b9aba3b9e819
context_sha256: 42384867fc611313fda80a8834335fda493a132a1ae1a11938c18e953eb1c70f
generated_at: 2026-12-14T10:16:23.055381+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/stores/two-factor.ts

## Purpose
Pinia store (Composition API) covering every 2FA surface for an account: the armed and available methods, the enrollment flow (setup → confirm → backup codes), and the login-time challenge (send → submit). It also holds the server-driven `resendAfter` cooldown, so the login challenge and the enrollment panel share one countdown instead of each component keeping its own.

## Key elements
- `useAccountTwoFactorStore` — the store, id `'account-two-factor'`. It is built on the toolkit's `useStructureRestApi` (`loading`, `isLoading`, `fetchAny`).
- `status` — a `TwoFactorStatus` ref, `undefined` until `fetchStatus` has resolved once.
- `challenge` — the live `LoginChallenge` (`challenge?`, `expiresAt`, `methods`, `defaultMethod?`, `remember?`). It is `undefined` outside the 2FA login step.
- `delivery` / `resendAvailableAt` / `secondsUntilResend` — the latest code delivery and the epoch-ms time its cooldown ends. `secondsUntilResend` is the remaining time from `useCountdown`.
- `trackDelivery(delivery)` — records a delivery and starts the cooldown from the server's `resendAfter`.
- `applyResendCooldown(promise)` — on a `TWO_FACTOR_RESEND_TOO_SOON` 429, starts the cooldown from the error's `retryAfter` (via `getRetryAfter`) and rethrows.
- `fetchStatus()` — loads the status, using request tickets so a stale or previous-viewer answer never overwrites `status`.
- `refetchStatusThen(value)` — re-reads the status and profile after a write, and returns the write's value. If the refresh fails it toasts via `notifyErrorMessages` and does not reject.
- `setupMethod(method, code?)` — starts or restarts enrollment of a method. It tracks the delivery when the response includes the delivery fields, refetches the profile, and returns the setup payload.
- `sendMethodCode(method)` — sends a code for an already-armed delivered method, tracks the delivery, and returns it.
- The documentation describes a confirm step that arms the pending method with its code, refetching the status afterwards. Its body is cut off in the visible source.
- The file also imports API calls for removing a method, disabling 2FA, regenerating backup codes, sending a login code and logging in with 2FA (`apiRemoveTwoFactorMethod`, `apiDisableTwoFactor`, `apiRegenerateBackupCodes`, `apiSendTwoFactorCode`, `apiLoginTwoFactor`). The docs reference `sendLoginCode`, `submitLoginCode` and `beginOAuthChallenge`. I could not see their implementations.

## Relationships
- **`src/modules/account/stores/auth.ts`**: the `LoginOutcome` type comes from here. The `challenge` ref is filled from the `mfa` branch of `useAccountAuthStore().login()`.
- **`src/modules/account/stores/profile.ts`**: after writes, `refetchProfileThen` calls `fetchProfile(true)`, which keeps the `/account` ETag valid for the profile's next save.
- **`src/modules/account/stores/credential.ts`** and **`src/modules/account/stores/deletion-restore.ts`**: both are imported by this store. Their use is not visible in the shown portion.
- **`src/modules/account/composables/use-countdown.ts`**: supplies the ticking `secondsLeft` for the resend cooldown.
- **Components and views** (`TwoFactorEnroll.vue`, `ProfileTwoFactor.vue`, `ReauthDialog.vue`, `TwoFactorChallenge.vue`, `Login.vue`, `OAuthCallback.vue`): these consume the store. The source comments say `TwoFactorEnroll.vue` keeps the setup payload, including the TOTP secret, in a component-local ref. OAuth-originated challenges come in through `beginOAuthChallenge`.
- **Infrastructure**: it uses `useSessionStore` (the viewer id in cache keys), `queryClient`, `createRequestTickets`, `useResetOnViewerChange`, and the `@api` and `@guebbit/vue-toolkit` clients.
- **Tests**: `two-factor-store.spec.ts`, `two-factor-challenge-view.spec.ts` and `oauth-callback-view.spec.ts`.

## Notes
- Every keyed `fetchAny` here is a write that borrows a key only for its loading flag. Each passes `forced: true` because the toolkit caches keyed reads for an hour, and without it a repeat call would be answered from the cache.
- The setup payload contains the TOTP secret, so the store deliberately does not cache it. This follows the same idiom as `api-keys` and `webhooks`.
- The resend cooldown always comes from the server (`resendAfter` or `retryAfter`), never from a client-chosen value.
- A failed post-write refresh is toasted and does not reject the action, because the write has already happened. Retrying could, for example, mint a second set of backup codes.
- In an OAuth-originated challenge, `challenge` and `remember` are both absent. The token travels in an httpOnly cookie, and OAuth has no "remember me" checkbox.
- `LoginChallenge.remember` carries the form's choice across the two login steps, because an `MfaChallenge` response has no `remember` field.
- The store follows the pattern of `src/modules/account/stores/sessions.ts`: plain refs, with actions that re-read from the server instead of patching local state.

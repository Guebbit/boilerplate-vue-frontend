---
source: src/modules/account/views/TwoFactorChallenge.vue
source_sha256: 61181f4dee23034d1da202829d9a1135ae2c1f3c6a908ea62215de972ff3d549
context_sha256: e880a16b789827da36e61eabc131c6a6ad80799ad943aba9ae90559e6550b1fb
generated_at: 2026-12-14T10:36:07.489706+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/TwoFactorChallenge.vue

## Purpose
The second step of the login flow. After `Login.vue` opens a two-factor challenge, this page lets the visitor request a code (for delivered methods) and submit it, or submit a backup code. It is a public route: the challenge token is the credential, not a session. A visitor who arrives with no live challenge (reload, bookmark) is redirected back to `Login`.

## Key elements
- **Component name block**: a plain `<script>` block exporting `name: 'TwoFactorChallengePage'`, because `<script setup>` cannot declare a name.
- **Store bindings**: `useAccountTwoFactorStore()` provides the actions. `storeToRefs` provides `challenge`, `delivery`, `secondsUntilResend` and `loading`.
- **`selectedMethod` / `activeMethod`**: the method currently offered. `onMounted` sets it to the challenge's `defaultMethod`, or else the first method. `activeMethod` is that entry looked up in `challenge.methods`.
- **`usingBackupCode`**: a UI-mode flag. The server tells a backup code from a normal code by its shape, so there is no separate field.
- **`secondsUntilChallengeExpires` / `challengeExpiryAnnouncement`**: a countdown on the challenge's own `expiresAt`, plus a screen-reader announcement. It speaks only at 60, 30 and 10 seconds and on expiry, not every tick.
- **`handleSend`**: calls `twoFactor.sendLoginCode(selectedMethod)`. On success it shows a toast. On failure it reports to `sendError`, which blocks the resend button in place.
- **`handleSubmit`**: calls `twoFactor.submitLoginCode(code)`.
  - An outcome of `'deletion-pending'` pushes to the `AccountRestoreChallenge` route. Any other success calls `redirectAfterLogin()`.
  - Errors go to `submitError`. If `isTwoFactorOff(error)` is true, it switches to backup-code mode.
  - A 429 is terminal. It sets `lockedOut`, picks `lockKind` from the rate-limit policy (`'mfa-challenge'` means `'budget'`, anything else means `'lock'`), and stores `lockMinutes` (the wait in seconds, rounded up to minutes). It then calls `clearChallenge()` and focuses the lock alert on the next tick.
- **`lockedMessage`**: the lock text. A spent budget says to sign in again. An account lock says to wait, with the minutes when known and a generic wait message when not.
- **`useBlockingError()` instances**: `sendError` for the resend button and `submitError` for the code form. They are separate instances.
- **Template**:
  - The page renders only when `challenge || lockedOut`.
  - The locked state shows an `InlineErrorAlert` and a `RouterLink` back to `Login`.
  - The normal state shows an intro line and a `v-select` that appears only with more than one method.
  - For delivered methods it shows a send/resend `v-btn`, disabled while `secondsUntilResend > 0`. It also shows a `role="status"` line with the delivery target and the send error alert.
  - It ends with the code form (`v-text-field`, `autocomplete="one-time-cod…"`).

## Relationships
- **`src/modules/account/stores/two-factor.ts`**: the source of the challenge state and of the `sendLoginCode`, `submitLoginCode` and `clearChallenge` actions.
- **`src/modules/account/composables/use-countdown.ts`**: `useExpiryCountdown` and `useCountdownAnnouncement` drive the challenge expiry countdown and its announcement.
- **`src/modules/account/composables/use-method-label.ts`**: `methodLabel` provides the display names in the method selector.
- **`src/modules/account/composables/use-post-login-redirect.ts`**: `redirectAfterLogin` sends the visitor to where they were headed after a successful submit.
- **`src/modules/account/two-factor-off.ts`**: `isTwoFactorOff` detects the server's "off" answer.
- **`src/modules/account/views/Login.vue`**: opens the challenge. It is the redirect target when none exists and the link target from the locked state.
- **`src/modules/account/tests/two-factor-challenge-view.spec.ts`**: the view's spec file.

## Notes
- `onUnmounted` calls `twoFactor.clearChallenge`, so a spent or abandoned challenge does not survive to the next visit.
- Wrong or expired codes show inline next to the submit button, not as field errors or toasts. The server names no field for them.
- The lock message deliberately has no ticking countdown. A number that changes every second would not be announced.
- Navigations use `routerLinkI18n({ name: ... })` for locale-aware route targets.
- The in-place error state comes from `useBlockingError`, and the rate-limit checks from `isRateLimited`, `getRateLimitPolicy` and `getRateLimitWait`. These helpers are imported from shared infrastructure modules.

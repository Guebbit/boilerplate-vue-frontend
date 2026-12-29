---
source: src/modules/account/views/TwoFactorChallenge.vue
source_sha256: 8ab4804a2859684a731f804aa3024f297798fb246f784274c12881cf14975fc7
context_sha256: 145524ae721420f998b870e64c774be8224853fa5bde900c194a0ed0b638822a
generated_at: 2026-12-29T06:01:46.400049+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/TwoFactorChallenge.vue

## Purpose
The second step of the login flow. It lets a visitor answer the two-factor challenge that `Login.vue` opened, using a code from an armed method or a backup code. The route is public because the challenge token is the credential, not a session. A visitor who arrives with no live challenge (a reload or a bookmark) is redirected back to `Login`.

## Key elements
- **Component name block**: a separate `<script>` block that sets `name: 'TwoFactorChallengePage'`, since `<script setup>` can't declare a name.
- **`challenge`, `delivery`, `secondsUntilResend`, `loading`**: refs taken from the two-factor store with `storeToRefs`. The store itself is kept whole for its actions.
- **`selectedMethod` / `activeMethod`**: the method currently offered. On mount it is set to the challenge's `defaultMethod`, or to the first method if there is none. `activeMethod` is that method's entry in the challenge's list.
- **`usingBackupCode`**: a UI mode flag. The server tells backup codes from normal codes by the code's shape.
- **`code`**: the typed code.
- **`secondsUntilChallengeExpires` / `challengeExpiryAnnouncement`**: a countdown on the challenge's own `expiresAt`. The screen-reader announcement fires only at 60, 30 and 10 seconds and on expiry.
- **`handleSend`**: asks the store to send a login code through the selected method. It does nothing while a call is in flight or when no method is selected. Success shows a toast. A failure is reported through `sendError`.
- **`handleSubmit`**: submits the code with `twoFactor.submitLoginCode`.
  - On success it calls `redirectAfterLogin()`.
  - If the outcome is `'deletion-pending'`, it pushes to the `AccountRestoreChallenge` route. If the visitor has already left the page, it clears the deletion-restore store instead.
  - On error it reports to `submitError`, an inline block next to the submit button.
  - If `isTwoFactorOff(error)` is true, it switches to backup-code mode.
  - On a 429 it sets `lockedOut`, picks `lockKind`, computes `lockMinutes`, clears the challenge and focuses the lock message.
- **`lockedOut`, `lockKind`, `lockMinutes`, `lockedMessage`**: the terminal lockout state. `'budget'` is the per-challenge guess budget, i.e. the `mfa-challenge` policy, and the message says to sign in again. `'lock'` is the account lock, and the message gives the wait in minutes, rounded up. If no wait was supplied, it uses a generic message.
- **`sendError` / `submitError`**: two separate `useBlockingError` instances, one for the resend button and one for the code form.
- **`onMounted` / `onUnmounted`**: `onMounted` redirects to `Login` if there is no challenge. `onUnmounted` calls `twoFactor.clearChallenge`.
- **Template**: it renders only while there is a `challenge` or `lockedOut`. In the lockout state it shows an `InlineErrorAlert` in a focusable wrapper and a link back to Login. Otherwise it shows the intro text, a `v-select` for the method (only when the challenge has more than one method), and a resend/send button (only when the active method `delivers`). The button is disabled during the resend cooldown. A `role="status"` paragraph announces the delivery. The rest of the template is not shown here.

## Relationships
- **`stores/two-factor.ts`**: provides the challenge state and the `sendLoginCode`, `submitLoginCode` and `clearChallenge` actions.
- **`stores/deletion-restore.ts`**: its `clear()` is called when the second factor passes for an account pending deletion but the visitor has already left the page.
- **`composables/use-post-login-redirect.ts`**: `redirectAfterLogin` runs after a successful submit.
- **`composables/use-countdown.ts`**: supplies `useExpiryCountdown` and `useCountdownAnnouncement`.
- **`composables/use-method-label.ts`**: translates method names into labels for the selector.
- **`two-factor-off.ts`**: `isTwoFactorOff` detects the server's "off" answer.
- **`views/Login.vue`**: opens the challenge and is the redirect target when none exists. It is also the link target from the lockout state.
- **Shared infrastructure**: `use-blocking-error`, `use-page-gone`, `errors.ts` (`isRateLimited`), `http/envelope.ts` (rate-limit policy and wait), `InlineErrorAlert`, and `routerLinkI18n`.
- **`tests/two-factor-challenge-view.spec.ts`**: the view's test spec.
- **`LinkTokenConfirmCard.vue`, `PasswordReset*.vue`, `Profile.vue`, `Signup.vue`, `ApiKeyCreate.vue`, `infrastructure/utils/logger.ts`**: listed as graph neighbors. The visible part of the file shows no direct interaction with them.

## Notes
- The challenge is cleared on unmount and on a 429, so a spent or abandoned challenge can't carry over to the next visit to the route.
- A wrong or expired code is shown as an inline error next to the submit button, not as a field error or a toast, because the server names no field for it.
- The expiry countdown tracks the challenge itself, not the shorter expiry of a delivered code.
- The visible ticking countdown is deliberately not a live region, and the lockout message has no ticking timer. A number that changes every second would not be announced usefully.

---
source: src/modules/account/components/AppVerificationBanner.vue
source_sha256: 237895b66c76c50315e254d8d60eaa129e2157b6497691331f90e0bce56ad79d
context_sha256: 267a39c2d8ec6b12709f767e6166240a69b9ea6e9bd923cc7cde75251f1e8504
generated_at: 2026-12-14T10:06:58.269026+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AppVerificationBanner.vue

## Purpose
A warning banner, mounted in the app shell so it appears on every page, that tells a signed-in visitor with an unverified email to confirm it. It exists because checkout rejects unverified addresses (`EMAIL_NOT_VERIFIED`), and the warning should reach the visitor before they hit that error. It offers one action: resend the verification email.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'AppVerificationBanner'`, so devtools and `<KeepAlive>` can identify the component. `<script setup>` can't declare a name itself.
- **`viewer`**: taken from `useSessionStore()` via `storeToRefs`. This is the session projection hydrated on every page load. The banner renders only when `viewer && !viewer.verified`.
- **`cooldown`**: a `ref` holding the seconds left before the resend button can be pressed again. Zero means it is enabled.
- **`startCooldown(seconds)`**: sets `cooldown` and starts a 1-second interval that counts it down. It clears any previous interval first and does nothing for values of 0 or less.
- **`handleResendVerification`**: calls `resendEmailVerification()`.
  - On success it starts the cooldown from the returned `resendAfter` and shows a `verification-banner.sent` toast.
  - On failure it starts a cooldown from `emailVerifyResendRetryAfter(error) ?? 0`, then reports the error through `notifyErrorMessages`.
- **Template**: a `v-alert` (warning, tonal, compact) with the message. A text `v-btn` sits in the `#append` slot and is disabled while `cooldown > 0`. Its label switches between `button-resend` and `button-resend-wait` (which receives `seconds`). Test hooks are `data-test="verify-banner"` and `data-test="verify-resend"`.
- **`onUnmounted`**: clears the interval.

## Relationships
- **`src/modules/account/email-verification.ts`**: supplies `resendEmailVerification` (the API call, resolving to the cooldown seconds) and `emailVerifyResendRetryAfter` (extracts the server's retry-after from an error).
- **`src/modules/account/tests/verification-banner.spec.ts`**: the spec for this component. It most likely uses the `data-test` selectors above.
- **`src/modules/account/index.ts`**: the module entry in the same folder. The banner file itself doesn't reference it.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file doesn't import or use it.
- Other dependencies outside the listed neighbors: `useNotificationsStore` from `@guebbit/vue-toolkit`, `vue-i18n`, and the session store and error-toast helper (`useSessionStore`, `notifyErrorMessages`) imported via `@/infrastructure/...`.

## Notes
- The cooldown always comes from the server, either in the success response or from the 429 error. The client never picks its own value, so it can't disagree with the endpoint's window.
- Signup already sends the first link, so the first press may land inside the server's cooldown. The error path handles this by counting down the server's number instead of leaving the button pressable.
- The shell keeps the banner mounted across pages, so the interval is cleared on unmount, as well as when the countdown reaches zero.
- The banner uses `viewer` (the session projection), not the account module's full record, which only the profile page fetches.
- A 409 for an already verified account is reported through the same error toast path.

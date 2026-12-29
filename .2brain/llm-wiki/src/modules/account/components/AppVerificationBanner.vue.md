---
source: src/modules/account/components/AppVerificationBanner.vue
source_sha256: 335bccacf23484d23b590067f22b92c95de019431daa51344c5e5c2dd26803e1
context_sha256: 96637214d17892dfd508e01a3ca33446a8ba10eb6d29436358051f5f037463ed
generated_at: 2026-12-29T05:55:45.001842+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/AppVerificationBanner.vue

## Purpose
A warning banner, mounted in the app shell so it appears on every page. It tells a signed-in visitor with an unverified email to confirm it, and lets them re-send the verification email. The checkout rejects unverified addresses (`EMAIL_NOT_VERIFIED`), so the warning needs to show before the visitor reaches it.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'AppVerificationBanner'`. It gives the SFC a stable name for devtools and `<KeepAlive>`, which `<script setup>` can't declare.
- **`viewer`**: taken from `useSessionStore()` via `storeToRefs`. This is the shell's projection of the signed-in visitor, hydrated on every page load. The banner renders only when `viewer` exists and `viewer.verified` is false.
- **`cooldown` / `ticker` / `startCooldown(seconds)`**: a countdown ref driven by a `setInterval`. It disables the resend button while above zero. A value of 0 or less leaves the button enabled.
- **`handleResendVerification`**: the banner's only action, wrapped in `singleFlight`, so a press while a request is in flight does nothing.
  - On success it starts the cooldown from the `resendAfter` value the server returns, then shows a toast.
  - On failure it starts a cooldown from `emailVerifyResendRetryAfter(error)` (or 0) and shows the error through `notifyErrorMessages`.
  - If `isAlreadyVerified(error)` is true, it calls `fetchProfile(true)` so the banner goes away. A failure of that fetch is swallowed.
- **`onVisibilityChange`**: when the tab becomes visible again and the viewer is unverified, it re-fetches the profile with `asPassive()`, because the address may have been verified in another tab. Failures are swallowed.
- **Template**: a `v-alert` (`data-test="verify-banner"`) showing either `verification-banner.message-dated` (with the email and a `formatDeadline(viewer.unverifiedLockAt)` date) or the plain `verification-banner.message`. A `v-btn` (`data-test="verify-resend"`) sits in the `#append` slot. It shows `button-resend-wait` with the seconds remaining while cooling down, and `button-resend` otherwise.
- **Scoped style**: below 600px, the grid areas are overridden so the button sits under the text.

## Relationships
- `src/modules/account/email-verification.ts`: supplies `resendEmailVerification`, `emailVerifyResendRetryAfter` and `isAlreadyVerified`, which drive the resend flow and its error handling.
- `src/modules/account/stores/profile.ts`: `useAccountProfileStore().fetchProfile` is called after an "already verified" error and on tab refocus, so the session's `viewer.verified` can update and hide the banner.
- `src/modules/account/tests/verification-banner.spec.ts`: the spec for this component.
- Outside the module, it uses `useSessionStore`, `notifyErrorMessages`, `singleFlight`, `formatDeadline`, `asPassive`, vue-i18n, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- The cooldown always comes from the server (the resend response, or the 429 retry-after on error), never from a client-chosen constant.
- The first press can land inside the server's cooldown, because signup already sent the first link. The error path therefore starts a countdown from the server's number.
- `visibilitychange` is registered at setup and removed in `onUnmounted`, which also clears the interval. The banner is mounted in the shell, so it outlives individual pages.
- The tab-refocus read is passive, so it doesn't count as activity for the staff idle clock.

---
source: src/modules/account/components/TwoFactorEnroll.vue
source_sha256: a48f0c61d2bc433b18d7c90e0187cf074cc12e938a42e4e78fb21d42179dc092
context_sha256: 828e1e9d7984cdf1fd256e4a4c7531df11dc400cd89ce985f73bafade22e3d6e
generated_at: 2026-12-29T05:57:22.989908+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/TwoFactorEnroll.vue

## Purpose
Dialog card that enrolls one two-factor method. On mount it starts the setup (unless the parent already supplies one), then renders either the device half (QR code plus manual-entry secret) or the delivered half (a "code sent to…" message, an expiry countdown and a resend button). Both halves share a code field, a confirm button and a cancel button. The component never branches on the method string. It branches only on `setup.delivers`.

## Key elements
- **Two script blocks**: a plain `<script>` sets `name: 'TwoFactorEnroll'`, and `<script setup>` holds the logic.
- **Props**:
  - `method` is the wire name of the method being enrolled.
  - `initialSetup?` is a `TwoFactorSetup` the parent already holds. When it is present, the card uses it and skips the mount-time setup call.
- **Emit**: `close(backupCodes?)`. It fires when enrollment succeeds or is abandoned. On success it carries the one-time backup codes when the account had none, and `undefined` otherwise.
- **`setup`**: a local `ref` for the pending setup. It holds the TOTP secret and `otpauthUri` and is deliberately kept out of the store.
- **`onMounted`**: uses `initialSetup` if given. Otherwise it calls `twoFactor.setupMethod(method)`. On failure it shows a toast through `notifyErrorMessages` and calls `closeAndClear`.
- **`qrCodeDataUrl` and the `watch`**: renders `setup.otpauthUri` into a data URL with `qrcode` (`immediate: true`). Render errors go to `onAmbientError`.
- **`useExpiryCountdown` and `useCountdownAnnouncement`**: count down to `setup.expiresAt`. A visible ticking number is paired with a separate `role="status"` region that speaks only at 60/30/10 seconds and on expiry.
- **`handleResend`**: calls `sendMethodCode(method)` and replaces `setup` with `{ ...delivery, method, delivers: true }`.
- **`handleConfirm`**: calls `confirmMethod(method, code)` and emits `close` with `result?.backupCodes`.
- **`closeAndClear`**: emits `close`, then calls `twoFactor.abandonSetup()`. Errors from `abandonSetup` go to `onAmbientError`.
- **`busy`**: true while `sendingCode` or `confirmingCode` is set. It guards both handlers and disables resend and cancel.
- **`useBlockingError`**: provides `codeError`, `reportCodeError` and `clearCodeError`. The error shows in an `InlineErrorAlert`, and typing in the code field clears it.

## Relationships
- **`stores/two-factor.ts`**: provides the actions `setupMethod`, `sendMethodCode`, `confirmMethod` and `abandonSetup`. The `delivery`, `secondsUntilResend`, `sendingCode` and `confirmingCode` refs come from it through `storeToRefs`.
- **`composables/use-countdown.ts`**: supplies `useExpiryCountdown` and `useCountdownAnnouncement`. `tests/two-factor-enroll-countdown.spec.ts` covers this countdown behavior.
- **`ProfileTwoFactor.vue`**: the parent that handles `close`, and that may pass `initialSetup` and receive the backup codes.
- **`@/infrastructure/utils/logger.ts`**: a graph neighbor, but this file does not use it directly.
- **`account/index.ts`**: a graph neighbor with no visible link in this file's code.
- **Other imports**:
  - `notifyErrorMessages`, `useBlockingError` and `useAmbientError` from `@/infrastructure/utils/`
  - `InlineErrorAlert` from `@/ui/molecules/`
  - `useNotificationsStore` from `@guebbit/vue-toolkit`

## Notes
- **Error handling differs by call.** A failed mount-time setup toasts and closes the dialog, because there is nowhere to show an inline alert. A failed resend or confirm blocks the card in place through `codeError`.
- **Resend uses `send`, not `setup`.** Once any factor is armed, `setup` asks for a code of its own, so a second method could not resend through it.
- **Cancelling clears the store's pending enrollment.** This stops the resend countdown's `setInterval` in the store, and the status is re-read afterwards. Without that, a canceled replace would not show the old app as still armed.
- **Secrets stay local.** The backup codes and the setup secret are never parked in the store.
- **The QR code is generated client-side** from `otpauthUri`, so the secret is not sent over the wire twice.
- **Resend availability.** The resend button is disabled while `secondsUntilResend > 0` or `busy`. The confirm button is disabled only when the code is empty.
- **Duplicate countdown strings.** The delivered half renders the countdown text and the live-region announcement as separate elements, both gated on `delivery`.

---
source: src/modules/account/components/TwoFactorEnroll.vue
source_sha256: 952f974199c842eb3b3f131fc22ae95456c6568a7a92412ec27f5fe943023a1e
context_sha256: 828e1e9d7984cdf1fd256e4a4c7531df11dc400cd89ce985f73bafade22e3d6e
generated_at: 2026-12-14T10:11:18.789011+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/TwoFactorEnroll.vue

## Purpose
Enrollment card for arming one two-factor method. On mount it starts the setup (unless the parent already supplies one), then renders either a device-method half (QR code plus manual-entry secret) or a delivered-method half ("code sent to…", expiry countdown, resend button), plus a code field and Cancel/Confirm actions. It never branches on the method string, only on the setup's `delivers` flag.

## Key elements
- **Props**: `method` (wire name of the method) and optional `initialSetup` (a `TwoFactorSetup` the parent already obtained, used when a wrong code must stay in the parent's prompt rather than close the dialog).
- **Emit**: `close(backupCodes?)`. It fires on success (carrying the one-time backup codes only when the account held none as the method was armed) or on abandonment. Backup codes are never held in a store.
- **`setup`** (local ref): the pending `TwoFactorSetup` (TOTP secret, `otpauthUri`, `delivers`, `sentTo`, `expiresAt`). It is kept out of the store on purpose.
- **`onMounted`**: uses `initialSetup` if present. Otherwise it calls `twoFactor.setupMethod(method)`. On failure it shows a toast (`notifyErrorMessages`) and calls `closeAndClear`.
- **`qrCodeDataUrl` + `watch`**: renders `setup.otpauthUri` into a data URL with `qrcode` (`immediate: true`). The image is generated client-side so the secret isn't sent twice. Errors go to `onAmbientError`.
- **`useExpiryCountdown` / `useCountdownAnnouncement`**: count down to `setup.expiresAt`, and produce a screen-reader announcement.
- **`handleResend`**: calls `twoFactor.sendMethodCode(method)` and replaces `setup` with `{ ...delivery, method, delivers: true }`.
- **`handleConfirm`**: calls `twoFactor.confirmMethod(method, code)` and emits `close` with `result?.backupCodes`.
- **`closeAndClear`**: emits `close`, then calls `twoFactor.abandonSetup()`. This stops the resend interval and re-reads the status. Errors go to `onAmbientError`.
- **`useBlockingError`** (`codeError`, `reportCodeError`, `clearCodeError`): one instance shared by resend and confirm. It drives an inline `InlineErrorAlert` and is cleared when the code field changes.
- **Template hooks**: `data-test` attributes `two-factor-enroll`, `-secret`, `-code`, `-error`, `-cancel`, `-confirm` and `two-factor-resend`.

## Relationships
- `src/modules/account/stores/two-factor.ts`: supplies the actions (`setupMethod`, `sendMethodCode`, `confirmMethod`, `abandonSetup`). Via `storeToRefs` it also supplies `delivery`, `secondsUntilResend`, `sendingCode` and `confirmingCode`.
- `src/modules/account/composables/use-countdown.ts`: provides `useExpiryCountdown` and `useCountdownAnnouncement`. `src/modules/account/tests/two-factor-enroll-countdown.spec.ts` covers the countdown behavior.
- `src/modules/account/components/ProfileTwoFactor.vue`: the parent that hosts this card in a dialog, passes `method` and `initialSetup`, and handles `close`. The wiring between the two is not visible in this file.
- `src/infrastructure/utils/logger.ts` and `src/modules/account/index.ts` (the module entry): listed as graph neighbors, but this file contains no direct interaction with them.
- Also uses `notifyErrorMessages`, `useBlockingError`, `useAmbientError`, `InlineErrorAlert`, and `useNotificationsStore` from `@guebbit/vue-toolkit`.

## Notes
- A failed mount-time `setup` shows a toast. Resend and confirm failures show an inline alert instead, because the dialog stays open for those.
- Resend uses `send`, not `setup`, because once any factor is armed `setup` requires a code itself.
- The visible countdown is not a live region. A separate `sr-only` `role="status"` paragraph announces only at 60/30/10s and on expiry, to avoid flooding screen readers.
- A second plain `<script>` block exists only to give the component a `name` (`TwoFactorEnroll`), which `<script setup>` cannot declare.
- The confirm button is disabled while `code` is empty. Pressing Enter in the form also submits through `handleConfirm`.

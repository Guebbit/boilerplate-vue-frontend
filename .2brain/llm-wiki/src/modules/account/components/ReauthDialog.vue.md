---
source: src/modules/account/components/ReauthDialog.vue
source_sha256: 38f431e4f437460c1df4939b80a636125bd92be384a4d73474b59d10cc27d4b7
context_sha256: b79f29a7998cc1d3cc0334df1fc1e66f0e378c5a466f20ba800bf0d68220c804
generated_at: 2026-12-29T05:57:03.977047+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ReauthDialog.vue

## Purpose
Step-up re-authentication prompt, mounted once by `LayoutDefault.vue` beside `<DialogHost />`. It asks the server which method the account can use (password, or an emailed code for accounts without a password). When the server's challenge lists `otp`, it also collects a second-factor code. On submit it calls `useReauthStore().reauth()` itself. A wrong answer keeps the dialog open for another try.

## Key elements
- **`reauthDialog` (`useReauthPromptStore`)**: the prompt queue the dialog renders and answers. `isOpen`, `requiredMethods`, `resolveStepUp()` and `rejectStepUp()` come from it.
- **`methods` / `method` / `noMethod`**: the server's ordered method list, the first entry (the one shown), and a flag for "server answered with nothing". `noMethod` is a dead end, such as a password-less account on a deployment that can't send mail.
- **`loadMethods()`**: calls `reauthMethods()`. If the first method is `password`, it focuses the password field on the next tick. On failure it clears `methods` and shows the error inline.
- **`password`, `code`, `otp`**: field values, all reset when the prompt opens.
- **`otpRequired`**: true when `requiredMethods` includes `otp`. This is the server's demand from the 401, not a guess from the profile.
- **`proof`**: computed `ReauthRequest`. It is `undefined` while the active field is empty, or while `otp` is required but empty. Otherwise it is a `password` or `email` body, with `{ otp }` added when required.
- **`submit()`**: sends `proof` through `useReauthStore().reauth()`. On success it calls `resolveStepUp()`. On failure the dialog stays open and `errorMessage` is set (details under Notes).
- **`isOpen` (writable computed)**: closing any way other than a successful submit (Escape, scrim, cancel) calls `rejectStepUp(new Error('REAUTH_CANCELED'))`.
- **Mailed-code flow**: `sent`, `cooldown` and `startCooldown()` drive a "send code" button with a countdown. The `sendReauthCode` and `reauthSendRetryAfter` imports support it.
- **Second-factor extras**: `useBackupCode` switches the OTP input to a backup code. `deliveredMethod` is the armed method whose `delivers` flag is set, and it is `undefined` when `factorsOff`. It gates the "Email me a code" button.
- **Block flags**: `emailCodeBlocked` and `submitBlocked` are raised by `blockFor()` for the server's `retryAfter`, defaulting to 60 seconds. Their timers are kept in `blockTimers`.
- **Refs**: `passwordField`, `codeField` and `otpField` are `VTextField` refs used for manual focus. `messageId` is a `useId()` value for `aria-describedby`.

## Relationships
- **`../stores/reauth.ts`**: provides `useReauthStore` (`reauth()`, `reauthing`), `reauthMethods`, `sendReauthCode` and `reauthSendRetryAfter`.
- **`../stores/two-factor.ts`**: `useAccountTwoFactorStore` supplies `status`, `secondsUntilResend` and `fetchStatus()`. The status is fetched on open only when `otpRequired`.
- **`../two-factor-off.ts`**: `isTwoFactorOff(error)` switches the OTP input to backup-code mode.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor. The visible part of the file doesn't show how it is used.
- **`src/modules/account/index.ts`**: listed as a graph neighbor. The visible part of the file doesn't show how it is used.
- **Infrastructure imports**:
  - `useReauthPromptStore` (`http/reauth-prompt.ts`)
  - `useSessionStore` (`session.ts`)
  - `getRateLimitWait` (`http/envelope.ts`)
  - `absentIs`, `getErrorMessage` and `isRateLimited` (`utils/errors.ts`)
  - `singleFlight` (`utils/single-flight.ts`)
  - `useAmbientError` (`utils/use-ambient-error.ts`)
- **UI imports**: `DialogShell`, `DIALOG_MAX_WIDTH` and `fieldErrorProps`.
- **Tests**: `reauth-dialog.spec.ts`, `reauth-dialog-error-message.spec.ts` and `reauth-dialog-viewer-change.spec.ts` in `src/modules/account/tests/` cover the dialog, including its error messages and viewer-change handling.

## Notes
- The dialog resets on every open via a `watch` on `reauthDialog.isOpen` with `immediate: true`, because it may be created while a prompt is already open. The reset clears fields, flags, timers and the cooldown, then reloads methods.
- Focus is set by hand with `nextTick` rather than `autofocus`, which a11y lint forbids.
- Error handling in `submit()`:
  - If the viewer's id changed while the call was in flight, the failure is ignored. It must not clear what the new person has typed.
  - A 422 shows the fixed "wrong password" or "wrong code" text only when no OTP is required. With OTP in the call, the server's own message is used, since either proof could be wrong.
  - A "two-factor off" error flips the input to backup-code mode.
  - A rate-limit error with OTP required blocks submit for the server's wait time.
  - Failed attempts clear `password` and `code`.
- Cancelling rejects the parked requests with `REAUTH_CANCELED`. Failed submits leave the prompt open so the parked requests can still be retried.
- The email-code and submit blocks use boolean flags with timers rather than a ticking number, so nothing announces them every second.

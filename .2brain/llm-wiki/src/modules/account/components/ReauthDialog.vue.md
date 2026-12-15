---
source: src/modules/account/components/ReauthDialog.vue
source_sha256: 39b1c2358499a459d583dbce8bf5836c30570a63f5f6a0c5b0d675b611fdd146
context_sha256: b79f29a7998cc1d3cc0334df1fc1e66f0e378c5a466f20ba800bf0d68220c804
generated_at: 2026-12-14T10:10:37.538896+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ReauthDialog.vue

## Purpose
Step-up re-authentication dialog, mounted once by `LayoutDefault.vue` beside `<DialogHost />`. It asks the server which method the account can use, then shows the matching form: a password field, or, for a passwordless account, a "send code" button plus a field for the mailed code. When the server's challenge demands a second factor, it adds an OTP field and sends it in the same call as the first proof. It submits through `useReauthStore().reauth()` itself and stays open after a wrong answer.

## Key elements
- **`reauthDialog` (`useReauthPromptStore`)**: the prompt queue. Its `isOpen` and `requiredMethods` drive the dialog. `resolveStepUp()` is called on success and `rejectStepUp(new Error('REAUTH_CANCELED'))` on cancel.
- **`isOpen` (writable computed)**: closing by any route other than a successful submit (Escape, scrim, cancel) rejects the interceptor's parked requests.
- **Form state**: `password`, `code`, `otp`, `errorMessage`, `sent`, `useBackupCode`. All are reset when the prompt opens.
- **`methods` / `method` / `noMethod`**: the server's ordered list from `reauthMethods()`. The first entry is the one shown. An empty list is shown as a dead end.
- **`loadMethods()`**: fetches the methods, focuses the password field when the method is `password`, and shows a failure inline.
- **`otpRequired`**: true when the 401's `requiredMethods` includes `otp`. It comes from the server, not from the profile.
- **`proof`**: computed `ReauthRequest` (a tagged `password` or `email` body, plus `otp` when required). It is `undefined` while a field is empty.
- **`submit()`**: calls `reauth(proof)`, then `resolveStepUp()` on success. On failure it sets `errorMessage`, clears the typed values, and keeps the prompt open.
- **`startCooldown()` / `cooldown`**: countdown timer for the server's resend cooldown on "send code".
- **`blockFor()`, `emailCodeBlocked`, `submitBlocked`**: hold a button disabled for the server's `retryAfter` (60s if absent). `emailCodeBlocked` is for the emailed-code send budget; `submitBlocked` is for the account lock.
- **`deliveredMethod`**: the armed 2FA method whose `delivers` flag is set. It is `undefined` when `factorsOff`. It gates the "Email me a code" button.
- **`twoFactorStatus` / `emailCodeCooldown`**: read from the account two-factor store, which also sends the emailed second-factor code.

## Relationships
- **`src/modules/account/stores/reauth.ts`**: provides `reauthMethods`, `reauthSendRetryAfter`, `sendReauthCode` and `useReauthStore` (the `reauthing` flag and `reauth()`).
- **`src/modules/account/stores/two-factor.ts`**: `useAccountTwoFactorStore` supplies the status (`fetchStatus()`, `methods`, `factorsOff`) and `secondsUntilResend`. Status is fetched on open when `otpRequired`.
- **`src/modules/account/two-factor-off.ts`**: `isTwoFactorOff(error)` detects the server's "off" answer and switches the field to backup-code mode.
- **`src/modules/account/index.ts`**: the module entry point.
- **`src/infrastructure/utils/logger.ts`**: a graph neighbor; the visible part of the file does not use it.
- **Other imports**: the prompt store, the session store, error helpers (`absentIs`, `getErrorMessage`, `isRateLimited`), `getRateLimitWait`, `useAmbientError`, `DialogShell`, `DIALOG_MAX_WIDTH` and `fieldErrorProps`.
- **Tests**: `src/modules/account/tests/reauth-dialog.spec.ts`, `src/modules/account/tests/reauth-dialog-error-message.spec.ts` and `src/modules/account/tests/reauth-dialog-viewer-change.spec.ts` cover it.

## Notes
- If the viewer id changed between submit and failure, the error is ignored. This stops an old answer from clearing what the new person is typing.
- A 422 gets the fixed "wrong password" or "wrong code" wording only when no second factor is involved. Otherwise the server's own message is shown, because it says which proof failed.
- Rate-limit errors on submit block it only when `otpRequired`, for the server-given duration.
- Autofocus is done by hand (`nextTick` and `.focus()`) because a11y lint forbids the `autofocus` attribute.
- The watcher on `isOpen` runs `immediate`, since the dialog may mount while a prompt is already open.
- Timers (`ticker`, `blockTimers`) are cleared on reopen and on unmount.
- The block flags are plain booleans rather than ticking numbers, so nothing is announced every second.

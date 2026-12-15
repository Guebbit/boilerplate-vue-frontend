---
source: src/modules/account/tests/reauth-dialog.spec.ts
source_sha256: 3c90e7e7374ef93e7acd0dc72862604527e7a33a1b5fc70c1b73e4720aecd1b3
context_sha256: ccc8f074540b02d75b64c5c98b6b9addaf5c18d97deb7569f6c8f5ccfa126337
generated_at: 2026-12-14T10:28:28.611373+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/tests/reauth-dialog.spec.ts

## Purpose
Unit tests for the `ReauthDialog` component, which is shown when a step-up re-authentication is requested. It covers the dialog's own behavior once the prompt store is open: submitting calls `reauth()`, success resolves the pending prompt, a wrong password shows an inline error and the dialog stays open, and canceling rejects the prompt. It also covers the second-factor (`otp`) field and the flow for an account with no password, which uses a mailed code. The interceptor's park/replay mechanics are covered elsewhere (`step-up.spec.ts`). The 422-vs-other error-message branch is covered in `reauth-dialog-error-message.spec.ts`.

## Key elements
- **Module-level mocks**
  - `src/modules/account/stores/reauth.ts` is mocked. `useReauthStore()` returns `{ reauth, reauthing }`. `reauthMethods`, `sendReauthCode` and `reauthSendRetryAfter` are also stubbed.
  - `src/modules/account/stores/two-factor.ts` is mocked. `useAccountTwoFactorStore` exposes `status`, `secondsUntilResend`, `fetchStatus` and `sendMethodCode`.
  - The prompt store (`useReauthPromptStore`) is deliberately the real one, so the test drives its open/close wiring.
- **`mountDialog()`**: mounts `ReauthDialog` with the `vuetify` and `i18n` plugins. `VDialog` is stubbed as a plain `<div><slot /></div>`.
- **`settled(wrapper)`**: waits two render ticks. One lets the prompt open. The other lets the server's method list arrive and the selected form render.
- **`openForEmail()`**: makes `reauthMethods` resolve `['email']`, opens a step-up, and returns `{ wrapper, stepUp }` after two ticks.
- **`beforeEach`**: sets a fresh Pinia, resets all stubs (methods default to `['password']`), and awaits `loadLocale('en')`.
- **`describe('ReauthDialog')` cases**
  - Nothing is rendered while no step-up is pending.
  - The password prompt appears when the store opens it, with submit disabled.
  - A successful `reauth({ method: 'password', password })` resolves the step-up.
  - A 422 rejection shows "That password is not right. Try again." and the dialog stays open.
  - An `otp` field appears only when `requestStepUp(['otp'])` is used. It is required for submit and is sent alongside the password.
  - No `otp` field appears when only recency is requested.
  - Clicking cancel rejects the step-up with `REAUTH_CANCELED`.
- **`describe('ReauthDialog — an account with no password')` cases** (visible portion)
  - The send and code fields are shown instead of a password field.
  - Sending the code calls `sendReauthCode`, shows the "sent" state, and disables the button with the cooldown (30) in its text.
  - A 429 rejection starts the countdown from its `retryAfter` (12) and shows the error message.
  - Typing the code and submitting calls `reauth({ method: 'email', code })`.

## Relationships
- `src/modules/account/components/ReauthDialog.vue`: the component under test. It is located through `data-test` hooks such as `reauth-dialog-password`, `-otp`, `-code`, `-send`, `-sent`, `-submit` and `-cancel`.
- `tests/support/unit/mounted-vm.ts`: supplies `nextRenderTick`, which is used to await re-renders.
- `tests/support/unit/wire-modules.ts`: `wireModulesIntoCore()` is called at import time so that the `account` module's i18n dictionary is registered. The dialog's copy comes from that dictionary.

## Notes
- Tests that don't care about the prompt's outcome attach `.catch(() => undefined)` to `requestStepUp()` to avoid unhandled rejections, since a cancel rejects it.
- The tests use promise chains and `return` rather than `async/await`.
- Mock state is held in module-level `ref`s and `vi.fn`s, and is reset in `beforeEach`.

---
source: src/modules/account/components/ProfileTwoFactor.vue
source_sha256: ef08dede9ee1baca2efb99d27ae12b8480eb7335c90df896aa6dd4c3fbc06dfd
context_sha256: 46636e1eb856ff60a8f5809af7e401476f780d9a65d33752cf784e6aec3eeb96
generated_at: 2026-12-29T05:56:50.374929+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileTwoFactor.vue

## Purpose
The account's two-factor authentication panel. It shows the armed 2FA methods (each removable, and an armed one can be replaced), the methods that could still be added, and the backup-codes count. Every mutation needs a code from an existing factor, collected through one shared code-prompt dialog. This comes on top of the fresh-auth the route already requires, which `ReauthDialog.vue` handles before these calls run.

## Key elements
- **Named `<script>` block**: sets `name: 'ProfileTwoFactor'` for devtools and `<KeepAlive>`, because `<script setup>` can't declare a name.
- **`twoFactor` store / `storeToRefs`**: exposes `status`, `mutatingWithCode`, `sendingCode` and `secondsUntilResend`. `fetchStatus` runs on mount.
- **`enrolling`**: the method currently open in `TwoFactorEnroll.vue`, or `undefined` when the dialog is closed.
- **`pendingSetup`**: the `TwoFactorSetup` obtained by the code prompt. It is passed to the enroll dialog so that dialog doesn't start a second setup. It is cleared on close because it holds the setup secret.
- **`revealedBackupCodes`**: the one-time codes to show, kept in the component rather than in a store.
- **`handleEnrollClose` / `handleBackupCodesDone`**: close the dialogs. `handleEnrollClose` opens the backup-codes reveal if the enroll dialog's `close` event carried codes. `handleBackupCodesDone` also calls `twoFactor.clearSetup()`.
- **`openEnroll(method)`**: three cases.
  - Nothing armed: opens the enroll dialog directly.
  - Method not yet armed: goes straight to the code prompt.
  - Method already armed (a replace): asks for confirmation first, then opens the code prompt.
  - Whether it is a replace is read from `status`, not passed in by the caller.
- **`CodePromptRequest`**: a union of `remove`, `disable`, `regenerate` and `enroll`. `codePrompt` holds the pending request and `codeInput` holds the typed code.
- **`openCodePrompt` / `startCodePrompt`**: `openCodePrompt` shows a destructive confirm dialog, then `startCodePrompt` clears the prior error and opens the prompt.
- **`handleRemove`, `handleDisableAll`, `handleRegenerate`**: call `openCodePrompt` with the matching confirmation text. `handleRemove` uses different copy when the method is the account's last factor, since removing it also discards the backup codes.
- **`runCodePromptMutation`**: dispatches to `removeMethod`, `disableAll`, `setupMethod` or `regenerateBackupCodes`. It returns a toast message, or `undefined` for enroll and regenerate, where the screen that opens is the feedback.
- **`submitCode`**: guarded by `promptBusy` (`mutatingWithCode || sendingCode`). On success it toasts and closes the prompt. On failure it calls `reportCodePromptError`, and the prompt stays open.
- **`deliveredMethod`**: the armed method whose server-side `delivers` flag is set, or `undefined` while `factorsOff` is true. It is for accounts whose only factor is delivered, since those have no device to read a code from.
- **`useBlockingError`**: provides `codePromptError`, `report` and `clear`, so errors appear inside the dialog instead of as toasts.
- **`useReturnFocus`**: used for the enroll, backup-codes and code-prompt dialogs.
- **`useFullscreenDialog` / `useTouchFriendlySize`**: make the dialog fullscreen on phones and size buttons for touch.

## Relationships
- **`stores/two-factor.ts`**: the source of `status` and the mutating actions (`fetchStatus`, `removeMethod`, `disableAll`, `setupMethod`, `regenerateBackupCodes`, `clearSetup`).
- **`TwoFactorEnroll.vue`**: the enrolment dialog. It is opened via `enrolling` and `pendingSetup`, and its `close` event may carry backup codes.
- **`TwoFactorBackupCodes.vue`**: the one-time reveal of `revealedBackupCodes`.
- **`composables/use-method-label.ts`**: `methodLabel` turns method wire names into display labels.
- **`@/infrastructure/utils/use-blocking-error.ts`** and **`errors.ts`**: provide the in-dialog error state and `notifyErrorMessages`.
- **`views/Profile.vue`**: presumably the host view, but that is not visible in this excerpt.
- **`tests/two-factor-view.spec.ts`**: a related test file.
- **`logger.ts` and `index.ts`**: graph neighbors, but no direct use of them appears in the visible content.

## Notes
- Failures in the code prompt never close it and never toast. This keeps the message where the user is looking and keeps the earlier confirmation.
- Backup codes and setup secrets are held in local refs, not the store, which follows the same idiom as `api-keys` and `webhooks`.
- The enroll code prompt runs `setupMethod` in this component rather than in the dialog, so that a wrong code stays in the prompt for another try.
- The confirm failure path in `openEnroll` is toasted via `notifyErrorMessages`, but `openCodePrompt` has no `.catch` of its own.

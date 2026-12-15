---
source: src/modules/account/components/ProfileTwoFactor.vue
source_sha256: 1f7ff188090c8db51f6f526a340d432d0274e5ac3ed5e583944bf234de5da80a
context_sha256: 46636e1eb856ff60a8f5809af7e401476f780d9a65d33752cf784e6aec3eeb96
generated_at: 2026-12-14T10:10:17.497747+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/ProfileTwoFactor.vue

## Purpose

The account's two-factor authentication panel. It lists armed 2FA methods (each removable; an armed one can also be replaced), the methods that could still be added, and the backup-codes count. Every mutation requires a code from an existing factor, collected through one shared code-prompt dialog, on top of the fresh-auth the route already demands (handled by a reauth dialog before these calls are reached).

## Key elements

- **Named `<script>` block**: exports `name: 'ProfileTwoFactor'` so the SFC has a stable name for devtools and `<KeepAlive>`. `<script setup>` cannot declare one.
- **`twoFactor` store / `storeToRefs`**: exposes `status`, `mutatingWithCode`, `sendingCode` and `secondsUntilResend`. `fetchStatus` runs on `onMounted`.
- **`enrolling`**: the method currently open in `TwoFactorEnroll.vue`, or `undefined` when closed.
- **`pendingSetup`**: a `TwoFactorSetup` obtained by the code prompt and passed to the enroll dialog so it opens on it rather than starting a second setup.
- **`revealedBackupCodes`**: one-time backup codes, held in component state rather than the store, following the same "never park a secret in a store" idiom as `api-keys` and `webhooks`.
- **`handleEnrollClose` / `handleBackupCodesDone`**: close the enroll dialog, open the backup-codes reveal if codes came with `close`, and call `twoFactor.clearSetup()` when the reveal is dismissed.
- **`openEnroll(method)`**:
  - If nothing is armed, it opens the dialog directly, since the first factor needs only the fresh password.
  - If another method is armed and this one is not, it starts the code prompt.
  - If this method is already armed (a replace), it first asks for confirmation (`color: 'warning'`), then starts the code prompt.
  - Whether it replaces is read off `status`, not passed in as a flag.
- **`CodePromptRequest`**: a union of `remove`, `disable`, `regenerate` and `enroll`. It tells `submitCode` which action to run.
- **`codePrompt` / `codeInput`**: the pending request and the typed code. `startCodePrompt` clears the previous error and input.
- **`useBlockingError()`** (`codePromptError`, `reportCodePromptError`, `clearCodePromptError`): shows failures, including a wrong code, inside the dialog instead of as a toast. The dialog stays open for another try.
- **`openCodePrompt`**: confirms the destructive intent (`color: 'error'`), then calls `startCodePrompt`.
- **`handleRemove` / `handleDisableAll` / `handleRegenerate`**: build the confirm message and request. `handleRemove` uses different copy for the last factor, where removal also discards the backup codes.
- **`runCodePromptMutation`**: calls `removeMethod`, `disableAll`, `setupMethod` or `regenerateBackupCodes`. It resolves with a toast message for remove and disable, and with `undefined` for enroll and regenerate, since the screen each opens is the feedback.
- **`submitCode`**: runs the pending mutation, toasts on success, closes the prompt, and routes failures to `reportCodePromptError`.
- **`deliveredMethod`**: a computed for the armed method whose server-side `delivers` flag is set (so it can mail a code). It is `undefined` when `status.factorsOff` is set.
- **`sendProofCode`**: starts mailing a proof code for the open prompt. It returns early if there is no `deliveredMethod`. Its body is cut off in the visible source.
- **Composables used**: `useFullscreenDialog` (full-screen on phones), `useTouchFriendlySize` (44px buttons below `sm`), `useReturnFocus` (called for the enroll dialog, backup-codes dialog and code prompt), `useMethodLabel`.

## Relationships

- **`src/modules/account/stores/two-factor.ts`**: `useAccountTwoFactorStore` supplies status, the mutating, sending and countdown state, and the actions `fetchStatus`, `removeMethod`, `disableAll`, `setupMethod`, `regenerateBackupCodes` and `clearSetup`.
- **`src/modules/account/components/TwoFactorEnroll.vue`**: child dialog shown while `enrolling` is set. It receives `pendingSetup`, and its `close` event may carry backup codes.
- **`src/modules/account/components/TwoFactorBackupCodes.vue`**: child that reveals `revealedBackupCodes`.
- **`src/modules/account/composables/use-method-label.ts`**: provides `methodLabel` for translating method names in confirm and toast copy.
- **`src/infrastructure/utils/logger.ts`**: a graph neighbor, but no use of it is visible in the portion of the file shown.
- **`src/modules/account/views/Profile.vue`**: a graph neighbor, presumably the parent view that hosts this panel (not shown in the visible source).
- **`src/modules/account/index.ts`** and **`src/modules/account/tests/two-factor-view.spec.ts`**: graph neighbors, presumably the module barrel and the spec that covers this panel (not shown in the visible source).
- **Other imports**: `useDialogStore` (`confirm`), `useNotificationsStore` from `@guebbit/vue-toolkit` (`addMessage`), `notifyErrorMessages` (reports a failed confirm dialog), `DIALOG_MAX_WIDTH` and `vue-i18n`.

## Notes

- Failures in the code prompt never toast. The dialog stays open so the confirmation isn't lost and the visitor can retry.
- The enroll flow's setup request is started in this component, not in `TwoFactorEnroll.vue`, so a wrong code stays in the code prompt.
- The first factor skips the code prompt entirely, because only the fresh password the route already demands is required.
- A failed confirm dialog in `openEnroll` goes to `notifyErrorMessages`, but `openCodePrompt` has no `.catch` in the visible code.

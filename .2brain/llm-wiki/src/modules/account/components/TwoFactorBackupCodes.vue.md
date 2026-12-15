---
source: src/modules/account/components/TwoFactorBackupCodes.vue
source_sha256: c03743f16c1a64639945d2d54650fad6bbf9f7dd817989e4f37ebac3fbc65ce7
context_sha256: 5b989e2819ba2f61199c48f85f478eb04a941af6c55f46f11b9f166246fd4dae
generated_at: 2026-12-14T10:11:00.561084+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/components/TwoFactorBackupCodes.vue

## Purpose
The one-time backup-codes screen for two-factor enrolment. It is shown once, right after a method is armed on an account that had no backup codes. The codes are never retrievable again, so the screen is blocking: the visitor must tick a "saved" checkbox before they can continue. Codes can be copied or downloaded as a text file.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'TwoFactorBackupCodes'`, because `<script setup>` cannot declare a component name. The name is used by devtools and `<KeepAlive>`.
- **Prop `codes: string[]`**: the clear-text codes to display.
- **Emit `done`**: fired when the "continue" button is clicked. The button stays disabled until the checkbox is ticked.
- **`confirmedSaved`**: ref bound to the checkbox. A watcher on `codes` resets it to `false`, so a new set of codes can't inherit an earlier tick.
- **`useLeaveGuard(...)`**: prompts before leaving the page while the codes are unconfirmed. It is active only while `!confirmedSaved`, and its second argument is `useSessionStore().isAuth`. The dialog's title, message and button labels come from `two-factor.backup-codes-leave-*` i18n keys.
- **`codesText`**: the codes joined with newlines. Copy and download both use it.
- **`copyCodes`**: from `useCopyToClipboard('two-factor.backup-codes-copy-failed')`. It copies the text and toasts the outcome.
- **`downloadCodes`**: builds a `text/plain` `File` client-side, named `backup-codes-<hostname>-<YYYY-MM-DD>.txt`, and passes it to `saveDownload`.
- **Template**: a Vuetify `v-card` with a list of codes, Copy and Download buttons, the confirm checkbox and a Continue button. All text goes through `vue-i18n` (`two-factor.backup-codes-*`). `data-test` attributes are provided for tests.

## Relationships
- **`ProfileTwoFactor.vue`**: the neighbouring two-factor component in the account module. It is presumably the parent that supplies `codes` and handles `done`; the file itself doesn't show this.
- **`src/modules/account/index.ts`**: the account module's entry point, listed as a graph neighbour. This file shows no direct interaction with it.
- **Shared composables**: it also uses `useCopyToClipboard` and `useLeaveGuard` from `@/ui/composables/`.

## Notes
- `confirmed.backupCodes` in `useAccountTwoFactorStore()` is populated only on the call that arms the method. That is why the screen can't be reopened.
- The download file is generated in the browser rather than by the server, since `saveDownload` accepts any `File`.
- `codes` is destructured from `defineProps` and watched via a getter (`() => codes`) to detect new code sets.

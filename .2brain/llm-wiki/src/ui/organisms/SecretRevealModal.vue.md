---
source: src/ui/organisms/SecretRevealModal.vue
source_sha256: cce4d8f738203bbae0c0d46f8fcc03f455ae60aa0eb95d33ec02cefbc2214f30
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:48.103352+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/SecretRevealModal.vue

## Purpose
A shared dialog that shows a plaintext secret (for example a webhook subscription secret or a minted API key) in the clear, with a copy button. It owns its `DialogShell`, which is open exactly while the `secret` prop is set. Callers change only the wording, and the default slot holds anything else they want to show under the secret.

## Key elements
- **Named component block**: a plain `<script>` block that sets `name: 'SecretRevealModal'`. `<script setup>` can't declare a name, so this gives the component a stable name for devtools and `<KeepAlive>`.
- **Props**
  - `secret?`: the plaintext to display. The dialog is open when it is not `undefined`.
  - `title?` and `intro?`: override the default heading (`generic.secret-reveal-title`) and intro paragraph (`generic.secret-reveal-intro`).
  - `closesFreely?`: marks a secret that can be shown again.
- **Emit `done`**: fires when the visitor confirms they saved the secret, or, with `closesFreely`, when they close the window.
- **`confirmedSaved`**: a ref bound to the "I have saved this secret" checkbox. A `watch` on `secret` resets it to `false` whenever the secret changes.
- **Template**
  - Renders the secret in a `<code>` element.
  - Renders a `CopyButton` with `failure-key="generic.secret-reveal-copy-failed"`.
  - Renders the default `<slot />`.
  - Renders the confirm checkbox, only when `!closesFreely`.
  - Renders a primary action button.
- **`data-test` hooks**: `secret-reveal`, `secret-reveal-value`, `secret-reveal-confirm-saved` and `secret-reveal-continue`.

## Relationships
- Uses `DialogShell` (`@/ui/organisms/DialogShell.vue`) as its container. It takes the `titleId` from the shell's default slot scope and applies it to the card title. It passes `:max-width="DIALOG_MAX_WIDTH.wide"` (from `@/ui/organisms/dialog-width.ts`) and sets `persistent` to `!closesFreely`.
- Uses `CopyButton` (`@/ui/molecules/CopyButton.vue`) to copy the secret, passing it `secret ?? ''`.
- Uses `useI18n` from `vue-i18n` for all of its text, and Vuetify components (`v-card`, `v-checkbox`, `v-btn` and others) for layout.
- The source comments say `account/components/TwoFactorBackupCodes.vue` shows its secret once in the same way. The comments also say the webhooks and api-keys modules use this modal.

## Notes
- **Default mode (show once)**
  - The dialog is `persistent`, so the only way out is the button.
  - The button reads `generic.secret-reveal-button-continue` and stays disabled until the checkbox is ticked.
- **`closesFreely` mode**
  - There is no checkbox.
  - The button is always enabled and reads `generic.close`.
  - The dialog closes like any other window.
- Any `update:model-value` event from `DialogShell` emits `done`.
- The component never clears `secret` itself. The parent must unset it in response to `done` to close the dialog.
- The `confirmedSaved` reset means a tick left over from an earlier reveal can't unlock a new secret.

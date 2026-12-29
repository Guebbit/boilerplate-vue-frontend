---
source: src/ui/organisms/SecretRevealModal.vue
source_sha256: 4a35c9163f89c0ed374cabe63eb874e924473a3d4140caf3109877726f450baf
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:15:14.517500+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/SecretRevealModal.vue

## Purpose
A shared dialog that shows a plaintext secret (webhook subscription secret, minted API key, personal token, etc.) with a copy button. It owns its `DialogShell` and is open exactly while the `secret` prop is set. Callers supply the wording; the default slot holds any extra content shown beneath the secret.

## Key elements
- **Named component block**: a plain `<script>` block exports `name: 'SecretRevealModal'`, because `<script setup>` cannot declare a name. This gives devtools and `<KeepAlive>` a stable name.
- **Props**
  - `secret?`: the plaintext to display. The dialog is open when it is not `undefined`.
  - `title?` and `intro?`: override the defaults `generic.secret-reveal-title` and `generic.secret-reveal-intro`.
  - `closesFreely?`: lets the dialog close like an ordinary window. It is off by default.
- **Emit `done`**: fires when the visitor is finished. That means they confirmed the secret is saved (the Continue button) or, with `closesFreely`, closed the window.
- **`confirmedSaved`**: a ref bound to the "I have saved this secret" checkbox. A `watch` on `secret` resets it to `false` whenever a new secret appears, so an old tick can't approve a new reveal.
- **Template**
  - The secret is rendered in a `<code>` block next to a `CopyButton`.
  - The default `<slot />` follows, then the confirm checkbox (only when `!closesFreely`).
  - The primary button reads `generic.close` with `closesFreely`, otherwise `generic.secret-reveal-button-continue`.
  - The `data-test` hooks are `secret-reveal`, `secret-reveal-value`, `secret-reveal-confirm-saved` and `secret-reveal-continue`.

## Relationships
- Wraps `DialogShell` (`@/ui/organisms/DialogShell.vue`). It passes the shell's `titleId` to the card title and uses `DIALOG_MAX_WIDTH.wide` from `@/ui/organisms/dialog-width.ts`.
- Uses `CopyButton` (`@/ui/molecules/CopyButton.vue`). It passes the secret as `text`, plus a label and the failure key `generic.secret-reveal-copy-failed`.
- Uses `vue-i18n` for all text.
- The doc comments say callers include the webhooks, api-keys and personal-token modules. They also say `account/components/TwoFactorBackupCodes.vue` follows the same show-once pattern.

## Notes
- **Default mode:** the dialog is `persistent`, so it can't be dismissed by clicking outside or pressing Esc. The Continue button stays disabled until the checkbox is ticked.
- **`closesFreely` mode:** the checkbox is hidden, the button is always enabled, and the dialog closes like any other. Use it only when the secret can be shown again.
- **`done` handling:** the dialog never clears `secret` itself. `@update:model-value` and the button both emit only `done`, so the parent must unset `secret` to close it.
- **Empty secret:** `CopyButton` receives `secret ?? ''` when no secret is set.

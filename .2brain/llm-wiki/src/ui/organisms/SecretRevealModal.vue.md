---
source: src/ui/organisms/SecretRevealModal.vue
source_sha256: 5907aeb7dd7c0391fb617f01d7bc2da020146e178383db8537e0ba6905f53a4b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:35:48.953344+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/SecretRevealModal.vue

## Purpose
A blocking, one-time secret-reveal dialog. It shows a plaintext secret (e.g. a webhook subscription secret or a minted API key) exactly once, with a copy button, and only lets the user proceed after ticking an "I have saved this secret" checkbox. It is shared by every module that mints a machine credential; only the wording differs per call site. Its blocking, checkbox-only-exit design follows the two-factor backup-codes component in the account module.

## Key elements
- **Named component block**: a plain `<script>` block exporting `name: 'SecretRevealModal'`, giving the SFC a stable name for devtools and `<KeepAlive>` (`<script setup>` cannot declare one).
- **Props**
  - `secret?: string`: the plaintext secret. The dialog is open while it is not `undefined`.
  - `title?: string`: overrides the default title (`generic.secret-reveal-title`).
  - `intro?: string`: overrides the default intro text (`generic.secret-reveal-intro`).
- **Emit** `done`: fired when the user clicks Continue.
- **Default slot**: extra caller content, rendered between the secret and the checkbox.
- **`confirmedSaved`**: a ref bound to the checkbox. It disables the Continue button while false, and a watcher on `secret` resets it to `false` whenever the secret changes.
- **Template**: a `DialogShell` (`persistent`, `DIALOG_MAX_WIDTH.wide`) wrapping a `v-card`. The card's title element uses the `titleId` slot prop from `DialogShell`. The secret is shown in a `<code>` block next to a `CopyButton`.
- **Test hooks** (`data-test`): `secret-reveal`, `secret-reveal-value`, `secret-reveal-confirm-saved`, `secret-reveal-continue`.

## Relationships
- No graph neighbors are listed for this file, so no dependency-graph interactions are documented here.
- In the source it imports and renders `DialogShell` and `CopyButton` components, reads `DIALOG_MAX_WIDTH` from a dialog-width module, and uses `vue-i18n` for its default text.

## Notes
- The modal owns its dialog and has no `v-model`. The parent opens and closes it by setting or clearing `secret`, so after `done` the parent must clear `secret` to close it.
- The dialog is `persistent`, and the only exit is the checkbox followed by Continue.
- Resetting the checkbox on every `secret` change stops a stale tick from carrying over to a new reveal.
- `CopyButton` receives `secret ?? ''`.

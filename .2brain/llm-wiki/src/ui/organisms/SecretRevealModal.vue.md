---
source: src/ui/organisms/SecretRevealModal.vue
source_sha256: 5907aeb7dd7c0391fb617f01d7bc2da020146e178383db8537e0ba6905f53a4b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:33:24.961491+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/SecretRevealModal.vue

## Purpose
A blocking dialog that shows a plaintext secret exactly once, for credentials that can't be retrieved again. Examples are a webhook subscription secret and a minted API key. The mechanism is shared across modules, and each call site supplies its own wording. It is modeled on `src/modules/account/components/TwoFactorBackupCodes.vue`.

## Key elements
- **Named script block**: a plain `<script>` that exports `name: 'SecretRevealModal'`. This gives devtools and `<KeepAlive>` a stable name, because `<script setup>` can't declare one.
- **Props**:
  - `secret?: string`: the plaintext to display. The dialog is open exactly while it is not `undefined`.
  - `title?: string`: overrides the default title `generic.secret-reveal-title`.
  - `intro?: string`: overrides the default intro `generic.secret-reveal-intro`.
- **Emit `done`**: fired when the user clicks Continue.
- **Default slot**: extra caller content, rendered between the secret row and the checkbox.
- **`confirmedSaved` ref**: backs the "I have saved this secret" checkbox. A `watch` on `secret` resets it to `false` whenever the secret changes.
- **Template**:
  - A `DialogShell` that is `persistent`, uses `DIALOG_MAX_WIDTH.wide`, and passes `titleId` to the card title.
  - The secret in a `<code>` block, with a `CopyButton` next to it.
  - A checkbox.
  - A primary Continue button that is disabled until the checkbox is ticked.
- **`data-test` hooks**: `secret-reveal`, `secret-reveal-value`, `secret-reveal-confirm-saved` and `secret-reveal-continue`.

## Relationships
The dependency graph lists no neighbors for this file. In the source, it imports `DialogShell`, `CopyButton`, `DIALOG_MAX_WIDTH` and `vue-i18n`, but none of these are graph neighbors.

## Notes
- The dialog is open whenever `secret !== undefined`. The parent closes it by clearing `secret`, usually in response to `done`.
- The dialog is persistent, so the checkbox and Continue are the only way out.
- The checkbox reset on `secret` change stops a leftover tick from a previous reveal from approving a new secret unread.
- `title` and `intro` have generic defaults, but the source says every current caller overrides them.

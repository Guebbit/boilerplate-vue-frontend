---
source: src/modules/account/views/EmailChangeConfirm.vue
source_sha256: 1f11910d756b71fba2de2e4d8650357db40c3d38014553a2f9fa1a6a7c9d851d
context_sha256: 96efbf9492137afc9876b5095799ee3b0f6632806f8d6ca268117c13e2088047
generated_at: 2026-12-14T10:33:29.469413+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/EmailChangeConfirm.vue

## Purpose
Public confirm page for an email change. The token mailed to the new address is the credential. The page is a thin wrapper that configures a shared `LinkTokenConfirmCard` with this flow's translation keys, test hooks, and the store action that spends the token.

## Key elements
- **Named script block**: a plain `<script>` exports `name: 'EmailChangeConfirmPage'`. This gives the component a stable name for devtools and `<KeepAlive>`, which `<script setup>` can't declare itself.
- **`confirmEmailChange`**: destructured from `useAccountProfileStore()` and passed to the card as `spend`. It confirms the new address against the emailed token.
- **`copy`**: translation keys under `email-change-confirm-page.*`: `intro`, `label-token`, `button-submit`, `token-required`, `success`.
- **`testIds`**: `data-test` hooks `email-change-token`, `email-change-submit`, `email-change-confirm-error`.
- **Template**: a `div#email-change-confirm-page` containing `LinkTokenConfirmCard` with `copy`, `test-ids`, `spend`, and `success-route="Home"`.

## Relationships
- **`src/modules/account/components/LinkTokenConfirmCard.vue`**: renders the token form. This page supplies `copy`, `test-ids`, `spend`, and `success-route` as props. The same card is also used by the verify-email confirm, per the module comment.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` provides `confirmEmailChange`.

## Notes
- The server treats the email-change token as a different token type from the verify-email token. The two are never interchangeable, even though both pages use the same card.
- On success the card routes to `Home`. A live session there shows the new address.

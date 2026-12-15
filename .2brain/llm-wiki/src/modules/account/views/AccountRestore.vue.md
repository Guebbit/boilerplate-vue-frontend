---
source: src/modules/account/views/AccountRestore.vue
source_sha256: b77db70bf82a39e122edbc496d6afdab75e2528c3e03fe66789d340848813724
context_sha256: 8da61f41d11264e0757ca4fdca26079348df3f4cc64d47216970441a82d206da
generated_at: 2026-12-14T10:33:06.767718+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/AccountRestore.vue

## Purpose
Public page that the "your account is scheduled for deletion" email links to. The one-time token in the link is the credential, so the route has no auth guard and works for signed-out visitors. The page renders a `LinkTokenConfirmCard` configured to cancel the pending account deletion.

## Key elements
- **Named script block**: a plain `<script>` exporting `{ name: 'AccountRestorePage' }`. It gives the SFC a stable name for devtools and `<KeepAlive>`, which `<script setup>` cannot declare.
- **`restoreAccount`**: destructured from `useAccountProfileStore()`. It is passed to the card as the `spend` callback and cancels the deletion the emailed link was sent for.
- **`copy`**: translation keys for this page, under the `account-restore-page.*` namespace: `intro`, `label`, `submit`, `tokenRequired` and `success`.
- **`testIds`**: `data-test` hooks `account-restore-token`, `account-restore-submit` and `account-restore-error`.
- **Template**: a `div#account-restore-page` wrapping `LinkTokenConfirmCard`. It passes `copy`, `test-ids`, `spend` (`restoreAccount`) and `success-route="Login"`.

## Relationships
- **`src/modules/account/components/LinkTokenConfirmCard.vue`**: renders the whole form. This page only supplies its copy keys, test IDs, the spend action and the success route. The card is used in its ordinary, non-destructive tone.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` provides `restoreAccount`.
- **`src/modules/account/tests/link-token-confirm-card.spec.ts`**: tests the card component. This page has no direct link to it beyond using the same card.

## Notes
- Restoring an account does not sign the user in, so success routes to `Login`.
- The page has no logic of its own. Token validation and submit behaviour live in `LinkTokenConfirmCard`.

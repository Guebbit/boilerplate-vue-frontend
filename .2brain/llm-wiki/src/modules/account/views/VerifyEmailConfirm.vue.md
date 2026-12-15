---
source: src/modules/account/views/VerifyEmailConfirm.vue
source_sha256: ca94453849ec00cafad3b89592bd1ada89e4e267fbc70329f99e09ee5abbd7aa
context_sha256: 8da61f41d11264e0757ca4fdca26079348df3f4cc64d47216970441a82d206da
generated_at: 2026-12-14T10:36:17.187914+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/VerifyEmailConfirm.vue

## Purpose
Public page that confirms an email address using a token from an emailed link. The visitor is not necessarily signed in, since the token is the credential. The page is a thin wrapper. It supplies the store action, translation keys, test IDs and success route to a shared confirm-card component.

## Key elements
- **Named script block**: a plain `<script>` exporting `name: 'VerifyEmailConfirmPage'`. It gives the SFC a stable name for devtools and `<KeepAlive>`, because `<script setup>` cannot declare one.
- **`confirmEmailVerification`**: destructured from `useAccountProfileStore()` and passed to the card as the `spend` callback that submits the token.
- **`copy`**: translation keys under the `verify-email-confirm-page.*` prefix: `intro`, `label-token`, `button-submit`, `token-required` and `success`.
- **`testIds`**: `data-test` hooks `verify-token`, `verify-submit` and `verify-email-confirm-error`.
- **Template**: a `<div id="verify-email-confirm-page">` wrapping one `LinkTokenConfirmCard`. It receives `copy`, `test-ids`, `spend` and `success-route="Home"`.

## Relationships
- **`src/modules/account/components/LinkTokenConfirmCard.vue`**: renders the token form and handles submission. This page configures it through props only.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` provides `confirmEmailVerification`.
- **`src/modules/account/tests/link-token-confirm-card.spec.ts`**: tests the card component. It does not test this page directly, as far as the visible code shows.

## Notes
- On success the card navigates to the `Home` route. The source comment says a live session will show the verification banner gone there.
- `confirmEmailVerification` is destructured from the store once at setup. This is fine if it is an action, but would lose reactivity if it were state.

---
source: src/modules/account/views/EmailChangeConfirm.vue
source_sha256: 91de6a05e7f4dc612f1e89e0ad3c99c174f3b41f6071b611174ba9c604c42338
context_sha256: 8da61f41d11264e0757ca4fdca26079348df3f4cc64d47216970441a82d206da
generated_at: 2026-12-29T06:00:34.340304+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/EmailChangeConfirm.vue

## Purpose
Public confirm page for an email change. The token mailed to the NEW address is the credential. The page is a thin wrapper that configures the shared `LinkTokenConfirmCard` form with email-change-specific translation keys, test IDs, the spend action, and the post-success route. The server treats this token as a different type from the verify-email token.

## Key elements
- **`export default { name: 'EmailChangeConfirmPage' }`**: a separate plain `<script>` block. It gives the component a stable name for devtools and `<KeepAlive>`, because `<script setup>` can't declare one.
- **`confirmEmailChange`**: destructured from `useAccountProfileStore()`. It is passed to the card as `spend` and confirms the new address against the emailed token.
- **`successRoute()`**: returns `'Home'` if `useSessionStore().isAuth` is true, otherwise `'Login'`. It is passed to the card as `success-route`.
- **`copy`**: translation keys under the `email-change-confirm-page.*` prefix: `intro`, `label-token`, `button-submit`, `token-required` and `success`.
- **`testIds`**: `data-test` hooks `email-change-token`, `email-change-submit` and `email-change-confirm-error`.
- **Template**: a `div#email-change-confirm-page` containing a single `LinkTokenConfirmCard`. It receives the props `copy`, `test-ids`, `spend` and `success-route`.

## Relationships
- **`../components/LinkTokenConfirmCard.vue`**: renders the form and receives all the props above. The page supplies configuration only.
- **`../stores/profile.ts`**: `useAccountProfileStore` provides `confirmEmailChange`.
- **`@/infrastructure/session.ts`**: `useSessionStore().isAuth` decides the success route.
- **`../tests/link-token-confirm-card.spec.ts`**: a neighbor in the dependency graph. It tests the card component this page uses.

## Notes
- The server ends every session when the address swaps, including this tab's. The next sign-in uses the new address. `successRoute` still returns `'Home'` for a signed-in user, described in the source as "somebody else who is signed in here".
- `useSessionStore()` is called inside `successRoute` when it runs, not at setup time.

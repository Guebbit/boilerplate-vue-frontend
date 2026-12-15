---
source: src/modules/account/views/EmailChangeUndo.vue
source_sha256: 086110c6ed26b96e0eb4fa4883f6941f0928c0b473aa0822395517be511d1998
context_sha256: 8da61f41d11264e0757ca4fdca26079348df3f4cc64d47216970441a82d206da
generated_at: 2026-12-14T10:33:39.682706+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/EmailChangeUndo.vue

## Purpose
Public page for undoing an email change. The link is sent to the old email address, and its token (a distinct token type on the server) serves as the credential. The page is a thin wrapper that configures the shared `LinkTokenConfirmCard` form with undo-specific copy, test IDs and the spend action. On success it routes to `Login`, because the server ended every session and there is no signed-in state to return to.

## Key elements
- **Named component block** (`<script lang="ts">`): exports `name: 'EmailChangeUndoPage'`. This gives the component a stable name for devtools and `<KeepAlive>`. A separate block is needed because `<script setup>` cannot declare a name.
- **`undoEmailChange`**: destructured from `useAccountProfileStore()`. It spends the undo token and is passed to the card as `spend`.
- **`copy`**: object of translation keys under the `email-change-undo-page.*` prefix. Its fields are `intro`, `label` (`label-token`), `submit` (`button-submit`), `tokenRequired` and `success`.
- **`testIds`**: `data-test` hooks `email-change-undo-token`, `email-change-undo-submit` and `email-change-undo-error`.
- **Template**: a `div#email-change-undo-page` that wraps `<LinkTokenConfirmCard>`. It receives `copy`, `test-ids`, `spend`, and `success-route="Login"`.

## Relationships
- **`src/modules/account/components/LinkTokenConfirmCard.vue`**: renders the form and runs the flow. This view supplies the props `copy`, `testIds`, `spend` and `successRoute`.
- **`src/modules/account/stores/profile.ts`**: `useAccountProfileStore` provides `undoEmailChange`.
- **`src/modules/account/tests/link-token-confirm-card.spec.ts`**: tests the card component. This view is not mentioned in the file's content.

## Notes
- The page has no logic of its own. Validation messaging, submission and navigation all happen inside `LinkTokenConfirmCard`.
- `undoEmailChange` is destructured from the store at setup time and passed as a plain function.

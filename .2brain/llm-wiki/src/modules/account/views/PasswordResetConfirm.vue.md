---
source: src/modules/account/views/PasswordResetConfirm.vue
source_sha256: a61117dfe95ed650307f8ee1ab2ac790e20a95fedd213d48639936952e9efd1d
context_sha256: 878050fd48a0dd404335aa4e548295e633254f489658b3a7064b6bd535a08e9e
generated_at: 2026-12-14T10:34:33.558334+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/PasswordResetConfirm.vue

## Purpose
Public page where a visitor sets a new password using an emailed one-time token. It serves two routes through a `mode` prop: `reset` (the normal reset link) and `setup` (the `account-setup` link sent when staff create an account). On success it shows a toast and redirects to `Login`.

## Key elements
- **Named script block**: a plain `<script>` exports `name: 'PasswordResetConfirmPage'`, because `<script setup>` cannot declare a component name.
- **`mode` prop** (`'reset' | 'setup'`, default `'reset'`): selects the submit label and whether the Terms box is always shown.
- **`termsRequired` / `showTerms`**: `showTerms` is true in `setup` mode, or in `reset` mode once the API has rejected with a 422 naming `termsAccepted` (detected by `namesTerms`).
- **Form and validation**: uses `useStructureFormValidation` with a zod schema.
  - `token`: required.
  - `password`: `usersPasswordSchema`.
  - `passwordConfirm`: `resetPasswordConfirmSchema`.
  - A `.refine` checks that the two password fields match.
  - A second `.refine` requires `termsAccepted` only while the Terms box is shown.
  - The token is prefilled with `readLinkToken(route)`.
  - Errors are revalidated when the locale changes. Invalid input shows a `generic.fix-errors` toast.
- **`useLinkTokenCleanup(route, router)`**: removes the token from the URL (for example a `#token=` fragment) so it does not leak into analytics or history.
- **Breach check**: a `watch` on `form.password` calls `checkPasswordBreach`. When `passwordBreached` is true, a warning `v-alert` is shown.
- **`useBlockingError`**: holds an in-place error (`confirmError`) for failures the server does not tie to a field, such as a spent or unknown token. It is rendered with `InlineErrorAlert` in the `after-submit` slot.
- **`submitForm`**:
  1. Clears the blocking error.
  2. Calls `confirmPasswordReset(token, password, passwordConfirm, showTerms ? true : undefined)`.
  3. On success, adds a toast and pushes `Login`.
  4. On failure, sets `termsRequired` if the error names terms, then calls `applyServerErrors`. Unmapped errors go to `reportConfirmError`.
- **Template**: a `FormCard` containing token, password and confirm-password text fields, `PasswordStrengthMeter`, the breach alert, and a conditional `TermsAcceptanceCheckbox`.

## Relationships
- `src/modules/account/stores/auth.ts`: supplies `confirmPasswordReset`, the only API action this page calls.
- `src/modules/account/schemas.ts`: provides `resetPasswordConfirmSchema` for the confirm field.
- `src/modules/account/composables/use-password-breach-check.ts`: provides `usePasswordBreachCheck`, an advisory breach flag and a debounced `check`.
- `src/modules/account/components/PasswordStrengthMeter.vue`: shows strength feedback for the password field.
- `src/modules/account/components/TermsAcceptanceCheckbox.vue`: the Terms box, bound to the form's `termsAccepted` field and shown conditionally.
- `src/modules/account/tests/password-reset-confirm-view.spec.ts` and `src/modules/account/tests/password-breach-hint.spec.ts`: tests covering this view and the breach hint.
- `src/infrastructure/utils/logger.ts` and `src/modules/account/views/TwoFactorChallenge.vue` are graph neighbors, but this file shows no direct use of either.

## Notes
- The breach check never blocks submission. The server re-checks regardless.
- The Terms tick is sent only when the box is shown. Otherwise `undefined` is passed.
- `router.push` is followed by `.then(() => undefined)` because its `NavigationFailure | undefined` result does not fit the submit handler's `Promise<void>`. A failed navigation is left to the router's own error handling.
- The page does not use `LinkTokenConfirmCard`, because it needs a multi-field form, a cross-field rule and server field errors.
- Test hooks: `data-test` attributes `password-breach-warning`, `password-reset-terms-accepted` and `password-reset-confirm-error`.

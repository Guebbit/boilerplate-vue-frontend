---
source: src/modules/account/views/PasswordResetConfirm.vue
source_sha256: 349e5742198d444a011ad302afa27860e920511e0f58cc92e9f2758ee6bddc89
context_sha256: 878050fd48a0dd404335aa4e548295e633254f489658b3a7064b6bd535a08e9e
generated_at: 2026-12-29T06:00:57.579358+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/PasswordResetConfirm.vue

## Purpose
Public page where a visitor sets a new password using a one-time emailed token. It serves two routes through a `mode` prop: `reset` (plain password reset) and `setup` (the `account-setup` link from the mail staff trigger when they create an account). Both modes use the same token and the same endpoint.

## Key elements
- **`mode` prop** (`'reset' | 'setup'`, default `'reset'`): sets the submit label. It also decides whether the Terms box is always shown (`setup`) or only on demand (`reset`).
- **`PasswordResetConfirmForm`**: form state with `token`, `password`, `passwordConfirm` and `termsAccepted`.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides the form state, errors, `handleSubmit` and `applyServerErrors`. Its zod schema combines:
  - a required token;
  - `usersPasswordSchema`;
  - `resetPasswordConfirmSchema`;
  - a `.refine` that the two passwords match;
  - a `.refine` that Terms are accepted, applied only while the Terms box is shown.
- **`termsRequired` / `showTerms`**: `termsRequired` is set when an API rejection names `termsAccepted`. `showTerms` is true in `setup` mode or once `termsRequired` is set. The `true` tick is sent to `confirmPasswordReset` only when the box is shown.
- **`namedFields(error)`**: extracts the field names from an API error body.
- **`linkIsDead`**: set when the API answers 422 with no named field. The form then offers a "Forgot password?" option for a new link.
- **`submitForm`**: clears the previous errors and calls `confirmPasswordReset`. On success it shows a toast and pushes to the `Login` route, unless the route changed while the request was pending. On failure it applies server errors to the fields, and any error that maps to no field goes to `reportConfirmError`.
- **Breach check**: a `watch` on `form.password` calls `checkPasswordBreach`. When `passwordBreached` is true, the template shows a warning alert.
- **`useBlockingError`**: holds the in-place error (`confirmError`, `confirmErrorType`) that is shown in `InlineErrorAlert`.
- **`useLinkTokenCleanup`** / **`readLinkToken`**: the token is prefilled from the link and removed from the URL. A newer link pasted over the page replaces the token and clears the errors.
- **Template**: a `FormCard` containing the token, password and confirm fields, `PasswordStrengthMeter`, the breach alert, the optional `TermsAcceptanceCheckbox`, and an `#after-submit` slot with `InlineErrorAlert`.

## Relationships
- `../stores/auth.ts`: `useAccountAuthStore().confirmPasswordReset` performs the reset call.
- `../schemas.ts`: supplies `resetPasswordConfirmSchema` for the confirm field.
- `../composables/use-password-breach-check.ts`: supplies `usePasswordBreachCheck`, which is advisory only and debounced.
- `../components/PasswordStrengthMeter.vue`: renders strength feedback for the new password.
- `../components/TermsAcceptanceCheckbox.vue`: the Terms checkbox, bound to `form.termsAccepted`.
- `@/modules/users` (`usersPasswordSchema`): supplies the password rules.
- Shared infrastructure: `FormCard`, `InlineErrorAlert`, `fieldErrorProps`, `useBlockingError`, `isAnswered`, the link-token utilities and `routerLinkI18n`.
- Tests: `tests/password-reset-confirm-view.spec.ts` covers the view, and `tests/password-breach-hint.spec.ts` covers the breach hint.

## Notes
- The file has two script blocks. The plain one only sets the component `name` (`PasswordResetConfirmPage`), because `<script setup>` cannot declare one.
- The breach check never blocks submit. The password-set paths are checked again server-side regardless.
- `submitForm` ignores a failed response if `form.token` no longer matches the token that was sent. A newer pasted link therefore does not inherit the old link's refusal.
- The page is deliberately not built on `LinkTokenConfirmCard`, because it is a multi-field form with a cross-field rule and server field errors.
- The `.then(() => undefined)` after `router.push` exists so the handler's type is `Promise<void>`. A failed navigation is left to the router's `onError`.

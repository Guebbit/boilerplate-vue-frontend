---
source: src/modules/account/views/PasswordResetRequest.vue
source_sha256: 718b51035df2299e71980ea28a17a21b151f203f53c7630f184bf7d805aaf369
context_sha256: e005d033b5fad79f27876042c1855654f152e0b219305d63a577b3853501d04a
generated_at: 2026-12-29T06:01:06.077499+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/PasswordResetRequest.vue

## Purpose
Public page where a visitor enters their email to request a password-reset token. It validates the email, sends the request (with an antibot token), and reports the outcome. The module doc says it shows the same acknowledgement whether or not the account exists, to avoid account enumeration.

## Key elements
- **Named script block**: exports `name: 'PasswordResetRequestPage'`, giving devtools and `<KeepAlive>` a stable name. `<script setup>` can't declare one.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): holds the `form` (`email`), `formErrors`, `showFormErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - The schema is `usersSchema.pick({ email: true })`.
  - `formElement` comes from the `FormCard` ref.
  - It revalidates when `locale` changes.
  - `onInvalid` shows a `generic.fix-errors` toast.
- **`submitForm`**: clears the previous request error, then runs `handleSubmit`.
  - On submit it calls `requestPasswordReset(email, withAntibotToken(sent))` inside `spendToken`.
  - On success it shows a `password-reset-request-page.success` toast.
  - On failure, `applyServerErrors` maps the error to the named field. Unmapped errors go to `reportRequestError`.
- **`useBlockingError`**: provides `requestError`, `requestErrorType`, `reportRequestError` and `clearRequestError` for failures that name no field.
- **`useAntibotToken`**: provides `antibotToken`, `resetSignal` and `spendToken`.
- **`useSlot('human-check')`**: returns the human-challenge widgets, rendered dynamically. Each gets `reset-signal` and sets `antibotToken` on `@solved`. They attach unconditionally because the endpoint is always guarded by `humanChallengeGate`.
- **Template**: a `FormCard` with a `v-text-field` for email, using `fieldErrorProps` and `data-test="password-reset-email"`. It has a back link to the `Login` route via `routerLinkI18n`. An `InlineErrorAlert` in the `#after-submit` slot (`data-test="password-reset-request-error"`) shows the blocking error.

## Relationships
- **`../stores/auth.ts`**: `useAccountAuthStore().requestPasswordReset` sends the reset email request.
- **`src/infrastructure/utils/logger.ts`**: it is a graph neighbor, but this file doesn't use it.
- **`../tests/password-reset-request-view.spec.ts`**: the spec for this view.
- **`TwoFactorChallenge.vue`**: a sibling account view. This file has no direct interaction with it.

## Notes
- Invalid input is revealed, announced and focused by the toolkit before the submit handler runs.
- A `@typescript-eslint` rule is disabled on the `formElement` getter because the template ref's SFC instance type can't be fully resolved.
- Success and failure display differ: success uses a toast, while unmapped API errors appear inline next to the submit button.

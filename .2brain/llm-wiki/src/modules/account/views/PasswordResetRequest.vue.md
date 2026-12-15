---
source: src/modules/account/views/PasswordResetRequest.vue
source_sha256: cd96e5fb2c295148c4efcd2e2724e5974cf34f50aac6d5aa1e1957c204b461b9
context_sha256: e005d033b5fad79f27876042c1855654f152e0b219305d63a577b3853501d04a
generated_at: 2026-12-14T10:34:49.876211+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/PasswordResetRequest.vue

## Purpose
Public page where a visitor enters an email address to request a password reset token. The view's own doc comment says it always shows the same acknowledgement whether or not the account exists, so it does not reveal which accounts are registered. The e2e test is cited for that assertion.

## Key elements
- **Named component block** (`<script lang="ts">`): sets `name: 'PasswordResetRequestPage'`. This gives the SFC a stable name for devtools and `<KeepAlive>`, since `<script setup>` cannot declare one.
- **`useStructureFormValidation`**: from `@guebbit/vue-toolkit`. It manages the `{ email }` form state, using `usersSchema.pick({ email: true })` as the validation schema. It returns `form`, `formErrors`, `showFormErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It is bound to the `FormCard`'s `<form>` element via a template ref (`card.value?.formElement`).
  - It revalidates when `locale` changes.
  - On invalid input it toasts `generic.fix-errors`.
- **`submitForm`**:
  1. Clears any previous blocking error.
  2. Runs `handleSubmit`, which calls `requestPasswordReset(email, withAntibotToken(antibotToken))` and then toasts `password-reset-request-page.success`.
  3. On failure, calls `applyServerErrors`. Errors the server maps to a field show on that field. Unmapped errors go to `reportRequestError`.
- **`useBlockingError`**: provides `message`, `type`, `report` and `clear` for an API failure that names no field. It is shown inline next to the submit button instead of as a toast.
- **`humanChecks` / `antibotToken`**: `useSlot('human-check')` returns the human-challenge components. They are rendered with `<component :is>`, and each one's `solved` event stores its token in `antibotToken`.
- **Template**: a `FormCard` (size `md`) containing a `v-text-field` for email (`data-test="password-reset-email"`) and the human-check widgets. The `#after-submit` slot holds an `InlineErrorAlert` (`data-test="password-reset-request-error"`). The card's back link points to the `Login` route via `routerLinkI18n`.

## Relationships
- **`src/modules/account/stores/auth.ts`**: `useAccountAuthStore().requestPasswordReset` sends the reset request.
- **`src/infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file does not import or use it.
- **`src/modules/account/tests/password-reset-request-view.spec.ts`**: the spec for this view.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: listed as a graph neighbor. This file has no direct reference to it.

## Notes
- The doc comment says `POST /account/password/reset` is always guarded by `humanChallengeGate`. The human-check widgets therefore attach unconditionally, rather than only after a first refusal.
- `antibotToken` is `undefined` until the visitor solves a check. It is still passed to `withAntibotToken` on every submit.
- Field errors are shown only when `showErrors` is true.
- `form.value.email!` uses a non-null assertion, since the form type has an optional `email`.
- An ESLint disable on the `formElement` getter works around TypeScript-ESLint not resolving the `FormCard` instance type.

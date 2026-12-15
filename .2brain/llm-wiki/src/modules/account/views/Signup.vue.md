---
source: src/modules/account/views/Signup.vue
source_sha256: 51f6c5fdfe1e68bcc9a95914b1292b7fbe3855b497c5b53160da65f9dbaebdb6
context_sha256: 222206177fb417c0b62218d397bb86467afc52e1cc567357a2f39e5db6e71e2a
generated_at: 2026-12-14T10:35:35.766486+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/Signup.vue

## Purpose
The signup page of the account module. It renders a registration form (email, password, confirmation, optional avatar, terms and analytics consent, optional human check) inside a `FormCard`. It validates the form with zod, creates the account, optionally uploads the avatar, then redirects the new session.

## Key elements
- **`SignupPage` component name**: declared in a separate plain `<script>` block, because `<script setup>` can't set a name. It gives devtools and `<KeepAlive>` a stable name.
- **`signupSchema`**: built from `usersSchema.pick({ email })` plus these fields:
  - `password` uses `usersPasswordSchema`.
  - `passwordConfirm` uses `signupPasswordConfirmSchema`.
  - `termsAccepted` must be `true`.
  - `analyticsConsent` is a plain boolean, so unchecked is valid.
  - `imageUpload` uses `imageUploadSchema`.
  - A final `.refine` checks that password and confirmation match, with the error on `passwordConfirm`.
  - Error messages are thunks, so they are translated at parse time.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): provides `form`, `formErrors`, `showErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - `revalidateOn: locale` re-translates errors already on screen.
  - `onInvalid` shows a `generic.fix-errors` toast.
  - `formElement` comes from the `FormCard` ref.
- **`usePasswordBreachCheck`**: a watcher on `form.password` calls `checkPasswordBreach`. A `passwordBreached` flag drives a warning `v-alert` (`data-test="password-breach-warning"`).
- **`useAxiosUploadProgress`**: `trackUpload` wraps the avatar upload, and `uploadProgress` feeds `FormImageUpload`.
- **`useSlot('human-check')`**: the widgets from this slot are rendered with `<component :is>`. Each one's `solved` event sets `antibotToken`.
- **`useBlockingError`**: `signupError`, `signupErrorType`, `reportSignupError` and `clearSignupError` back an `InlineErrorAlert` in the `#after-submit` slot (`data-test="signup-error"`).
- **`uploadPickedAvatar`**: returns early if no image was picked. Otherwise it calls `setAvatarAfterSignup` through `trackUpload`. A failure only shows an `avatar-upload-failed` toast and never fails the signup.
- **`submitForm`**: clears the blocking error, then runs `handleSubmit` with this chain:
  1. `signup(..., withAntibotToken(antibotToken.value))`
  2. `uploadPickedAvatar()`
  3. `redirectAfterLogin()`
  4. a `success-email-code-sent` toast

  Failures go to `applyServerErrors`. An error that maps to no field goes to `reportSignupError`.

## Relationships
- **`src/modules/account/stores/auth.ts`**: `useAccountAuthStore` supplies `signup` and `setAvatarAfterSignup`.
- **`src/modules/account/composables/use-post-login-redirect.ts`**: `redirectAfterLogin` runs after signup, so `?continue=` is honoured as it is in the login steps.
- **`src/modules/account/composables/use-password-breach-check.ts`**: provides the advisory breach check.
- **`src/modules/account/schemas.ts`**: provides `signupPasswordConfirmSchema`.
- **`src/modules/account/components/PasswordStrengthMeter.vue`**: shows password strength under the password field.
- **`src/modules/account/components/TermsAcceptanceCheckbox.vue`**: the terms checkbox bound to `termsAccepted`.
- **`src/modules/account/components/OAuthButtons.vue`**: a sibling account component that appears in the neighbor graph. The visible portion of the file does not show how it is used.
- **`src/modules/account/views/TwoFactorChallenge.vue`**: a sibling account view. The visible portion does not show a direct interaction.
- **`src/infrastructure/utils/logger.ts`**: a graph neighbor whose use is not visible in the shown portion.
- **Tests**: `src/modules/account/tests/signup-continue.spec.ts`, `signup-antibot.spec.ts`, `password-breach-hint.spec.ts` and `oauth-continue.spec.ts` sit alongside it and cover the redirect, antibot, breach hint and OAuth flows.
- **Shared UI and infrastructure**:
  - `FormCard`, `FormImageUpload` and `InlineErrorAlert`
  - `fieldErrorProps`
  - `withAntibotToken`
  - `imageUploadSchema`
  - `@/modules/users` schemas

## Notes
- Signup logs the user in. `POST /account/signup` sets the session cookies, and the router's restore guard mints the access token. The new account stays `unverified`.
- The avatar goes in a separate `PATCH /account` after signup, because the signup endpoint takes no file.
- The breach check is advisory only and never blocks submit. It runs on every keystroke, and the composable does the debouncing.
- The human-check widgets attach unconditionally, because the signup endpoint is always behind `humanChallengeGate`. Login and payment wait for a first refusal instead.
- Server-side, the contract's `enum: [true]` on `termsAccepted` also enforces terms acceptance.
- No username field exists on this form. The store defaults the username to the email address.

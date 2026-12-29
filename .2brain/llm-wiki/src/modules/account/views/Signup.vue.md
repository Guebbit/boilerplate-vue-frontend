---
source: src/modules/account/views/Signup.vue
source_sha256: 858c6cc334727649c412816139af6921ae4fa5952a9328967038c49787e02394
context_sha256: 8646620cecb9f64f0949383bcc18b863c6933c19a51bc02430e3ce98fab1e6f9
generated_at: 2026-12-29T06:01:32.728090+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/Signup.vue

## Purpose
The account sign-up page (component name `SignupPage`). It renders a validated registration form (email, password, password confirmation, terms and analytics consent, optional avatar) and calls the account auth store to create the account. After a successful signup it either completes the sign-in flow or sends the visitor to the login page.

## Key elements
- **`signupSchema`**: a zod schema built from `usersSchema.pick({ email })`. It extends that with `usersPasswordSchema`, `signupPasswordConfirmSchema`, a `termsAccepted` boolean refined to `true`, an `analyticsConsent` boolean (optional to tick) and `imageUpload` (`imageUploadSchema`). A final `.refine` checks that password and confirmation match, with the error on `passwordConfirm`. Messages are thunked through `t()`.
- **`useStructureFormValidation`**: from `@guebbit/vue-toolkit`. It supplies `form`, `formErrors`, `showFormErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`. It re-translates visible errors when `locale` changes, and `onInvalid` shows a `generic.fix-errors` toast.
- **Breach check**: a watcher on `form.password` calls `checkPasswordBreach` from `usePasswordBreachCheck`. When `passwordBreached` is true, a `v-alert` (`data-test="password-breach-warning"`) appears. This is advisory only and never blocks submit.
- **`uploadPickedAvatar`**: sends the picked avatar via `setAvatarAfterSignup`, wrapped in `trackUpload` so `FormImageUpload` can show progress. A failure only shows an `avatar-upload-failed` toast.
- **`enter`**: the signed-in ending. It uploads the avatar. If the page has been left (`pageGone()`), it calls `useCredentialStore().restore()`. Then it runs `redirectAfterLogin()` and shows a success toast (`success-email-code-sent`).
- **`askToSignIn`**: shows `success-sign-in-to-go-on`. If the page is still open, it pushes the `Login` route with the current `route.query`, so `?continue=` is kept.
- **`submitForm`**: clears the blocking error and runs `handleSubmit`. Inside, `spendToken` and `withAntibotToken` attach the human-check token to `signup(...)`. It then calls `enter()` if the `isAuth` cookie (`BROWSER_STORAGE_NAME.isAuth`) is set, and `askToSignIn()` otherwise. Server errors go through `applyServerErrors`. Any error that names no field is reported through `reportSignupError`.
- **`humanChecks`**: `useSlot('human-check')` holds the human-challenge widgets, which are rendered once a provider is active.
- **Template**: `FormCard` wraps `v-text-field`s for email, password and confirmation, plus `PasswordStrengthMeter`, the breach alert, `TermsAcceptanceCheckbox`, `FormImageUpload`, `OAuthButtons` and `InlineErrorAlert`. Of these, only the `v-text-field`s for email and password, `PasswordStrengthMeter` and the breach alert are visible in the provided content, and the template is cut off after the confirm field starts.

## Relationships
- **`../stores/auth.ts`**: `useAccountAuthStore` provides `signup` and `setAvatarAfterSignup`.
- **`../stores/credential.ts`**: `useCredentialStore().restore()` is called in `enter` when the page has already been left.
- **`../schemas.ts`**: supplies `signupPasswordConfirmSchema`.
- **`../composables/use-password-breach-check.ts`**: provides the debounced, advisory breach check.
- **`../composables/use-post-login-redirect.ts`**: `redirectAfterLogin` is the shared ending used by both login steps, so signup honours `?continue=` the same way.
- **`../components/PasswordStrengthMeter.vue`**: rendered under the password field.
- **`../components/TermsAcceptanceCheckbox.vue`** and **`../components/OAuthButtons.vue`**: imported and used by the form.
- **`./TwoFactorChallenge.vue`**: no direct use appears in the visible content.
- **`@/infrastructure/utils/logger.ts`**: no use appears in the visible content.
- **Tests**: `signup-antibot.spec.ts`, `signup-continue.spec.ts`, `password-breach-hint.spec.ts` and `oauth-continue.spec.ts` cover this view's anti-bot, `?continue=`, breach-hint and OAuth behavior.

## Notes
- The file has two script blocks. The plain `<script>` only sets `name: 'SignupPage'`, because `<script setup>` cannot declare a name.
- Signup does log the user in: `POST /account/signup` sets the session cookies. The new account is `unverified`. An answer without the `isAuth` cookie (for example a repeated send) is treated as not signed in, so the page goes to Login instead of claiming the account is ready.
- The avatar is not part of the signup request. It goes in a follow-up `PATCH /account` after the session exists. Its failure never fails the signup.
- `termsAccepted` is also enforced server-side by the contract (`enum: [true]`).
- The anti-bot token is attached on every signup submit, because the endpoint is always guarded. This differs from the login and payment flows, which add it only after a first refusal.

---
source: src/modules/account/views/Login.vue
source_sha256: 5111c6d2243d23e337f9e155cb223e3ab323c640216d6cb844f7200aafe61d65
context_sha256: 05ec0958a46d7dc6a013a7f0daf0b0eac398405bb427708b547a1e602dbcad64
generated_at: 2026-12-29T06:00:46.007015+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/Login.vue

## Purpose
The login page for the account module. It renders an email/password form (with "remember me", a password visibility toggle, a password-reset link and OAuth buttons). It validates the form, authenticates through the auth store, and sends the visitor to the next step. That step depends on the outcome: a normal redirect, a two-factor challenge, or an account-restore offer.

## Key elements
- **`LoginPage` name block**: a separate `<script>` block that gives the SFC a stable `name`, because `<script setup>` can't declare one.
- **`loginSchema`**: `usersSchema.pick({ email: true })` extended with `password: loginPasswordSchema` from `../schemas.ts`.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): supplies `form`, `formErrors`, `showErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - It is bound to the `FormCard`'s `<form>` element.
  - `revalidateOn: locale` re-translates errors already on screen when the language changes.
  - `onInvalid` shows a `generic.fix-errors` toast.
- **`submitForm`**: clears the blocking error, then runs `handleSubmit` and calls `useAccountAuthStore().login(email, password, remember, withAntibotToken(sent))` inside `spendToken`. It then branches on `outcome.kind`:
  - `deletion-pending`: calls `useAccountDeletionRestoreStore().begin(...)` and pushes `AccountRestoreChallenge`.
  - `mfa`: calls `useAccountTwoFactorStore().beginLoginChallenge(...)` and pushes `TwoFactorChallenge`.
  - Otherwise: calls `redirectAfterLogin()`.
  - Both pushes carry `route.query` and use `routerLinkI18n`.
- **Error handling in `.catch`**:
  - An antibot failure (`isAntibotVerificationFailed`) sets `requiresHumanCheck = true` and reports the error. The form stays filled in.
  - Any other error goes to `applyServerErrors`. If the server named no field, `onUnmapped` calls `reportLoginError`.
- **`useBlockingError`**: provides `loginError`, `loginErrorType`, `reportLoginError` and `clearLoginError`. The error is shown in an `InlineErrorAlert` (`data-test="login-error"`) in the `after-submit` slot.
- **Human check**: `useSlot('human-check')` supplies the widget components. They render only when `requiresHumanCheck` is true, receive `resetSignal`, and set `antibotToken` on their `solved` event.
- **`showPassword`** and **`toggleSize`** (`useTouchFriendlySize`): control the password toggle, using `Eye`/`EyeOff` icons.
- **`pageGone`** (`usePageGone`): reports whether the visitor has left the page.

## Relationships
- **`stores/auth.ts`**: `useAccountAuthStore().login` performs the authentication and returns the outcome that `submitForm` branches on.
- **`stores/two-factor.ts`**: `beginLoginChallenge` stores the MFA challenge before the push to `TwoFactorChallenge`.
- **`views/TwoFactorChallenge.vue`**: the destination route for `mfa` outcomes.
- **`stores/deletion-restore.ts`**: `begin` stores the restore offer before the push to `AccountRestoreChallenge`.
- **`composables/use-post-login-redirect.ts`**: `redirectAfterLogin` is called for plain sessions.
- **`schemas.ts`**: supplies `loginPasswordSchema`.
- **`components/OAuthButtons.vue`**: rendered in the `FormCard` footer slot.
- **`infrastructure/utils/logger.ts`**: listed as a graph neighbor, but this file doesn't visibly use it.
- **Tests**: `login-antibot.spec.ts`, `login-refusal.spec.ts`, `login-view-i18n.spec.ts` and `oauth-continue.spec.ts` cover this view.

## Notes
- If the visitor leaves the page before the answer arrives (`pageGone()`), only a `session` outcome continues. The `mfa` and `deletion-pending` steps are skipped, because nobody is signed in yet.
- The form's `remember` is a boolean checkbox, whereas the `LoginRequest` contract's `remember` is a tier. The store does the mapping.
- A 401 names no field, so it appears as a blocked-form message next to the submit button, not as a toast. A 422 naming `email` appears under that field.
- The human check is not shown on a first attempt. It appears only after the server refuses the request with an antibot verification failure. The visitor solves it and presses submit again.
- The `.then(() => undefined)` discards the router's `NavigationFailure`, since the `handleSubmit` handler should resolve with nothing.
- The ESLint disable on `formElement` works around TypeScript-ESLint failing to resolve the `FormCard` instance type.

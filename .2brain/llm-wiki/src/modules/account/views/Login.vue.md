---
source: src/modules/account/views/Login.vue
source_sha256: b16789c5aa83e51d9e68910e95ec08e010eb50bc42983987ba84d6b4da317f49
context_sha256: 2c400b34fd3d415289e1d9ce0fef75b9e1839848603b1aa63668474d67f06441
generated_at: 2026-12-14T10:33:58.216493+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/views/Login.vue

## Purpose
The login page (component name `LoginPage`). It renders an email/password form inside a `FormCard`, validates it against a schema derived from the shared users schema, and authenticates through the account auth store. Depending on the login outcome, it redirects normally, starts a two-factor challenge, or starts an account-deletion restore flow.

## Key elements
- **`loginSchema`**: `usersSchema.pick({ email: true })` extended with `password: loginPasswordSchema`.
- **`useStructureFormValidation`** (from `@guebbit/vue-toolkit`): supplies `form` (`email`, `password`, `remember`), `formErrors`, `showErrors`, `isSubmitting`, `handleSubmit` and `applyServerErrors`.
  - `revalidateOn: locale` re-translates errors already on screen when the language changes.
  - `onInvalid` shows a `generic.fix-errors` toast.
  - `formElement` comes from the `FormCard` template ref (`card`).
- **`submitForm`**: clears the blocking error, then calls `useAccountAuthStore().login(email, password, remember, withAntibotToken(...))`. The outcome is handled as follows:
  - `deletion-pending`: calls `useAccountDeletionRestoreStore().begin(...)` and pushes the `AccountRestoreChallenge` route.
  - `mfa`: calls `useAccountTwoFactorStore().beginLoginChallenge(...)` and pushes the `TwoFactorChallenge` route.
  - Any other outcome: calls `redirectAfterLogin()`.
  - Both pushes keep `route.query` and use `routerLinkI18n`.
- **Error handling**:
  - An antibot verification failure (`isAntibotVerificationFailed`) sets `requiresHumanCheck` and reports the error.
  - Any other error goes to `applyServerErrors`, which attaches field errors. Errors it cannot map go to `reportLoginError`.
- **`useBlockingError`** (`loginError`, `loginErrorType`): a per-submit error shown in `InlineErrorAlert` (`data-test="login-error"`) in the `after-submit` slot.
- **Human check**: `useSlot('human-check')` supplies components rendered only while `requiresHumanCheck` is true. Their `solved` event fills `antibotToken`.
- **Template extras**:
  - A password show/hide toggle (`Eye`/`EyeOff`), sized by `useTouchFriendlySize`.
  - A "remember me" checkbox.
  - A `RouterLink` to `PasswordResetRequest`.
  - `OAuthButtons` in the `footer` slot.

## Relationships
- `src/modules/account/stores/auth.ts`: `login()` performs the authentication and returns the outcome that `submitForm` branches on.
- `src/modules/account/stores/two-factor.ts`: `beginLoginChallenge` receives the MFA outcome and the remember flag.
- `src/modules/account/stores/deletion-restore.ts`: `begin` receives the deletion-pending outcome.
- `src/modules/account/views/TwoFactorChallenge.vue`: the route pushed when the account has 2FA armed.
- `src/modules/account/composables/use-post-login-redirect.ts`: provides `redirectAfterLogin` for plain sessions.
- `src/modules/account/schemas.ts`: provides `loginPasswordSchema`.
- `src/modules/account/components/OAuthButtons.vue`: rendered in the form footer.
- `src/infrastructure/utils/logger.ts`: listed as a graph neighbor, but the file's visible code does not use it.
- Tests: `src/modules/account/tests/login-antibot.spec.ts`, `src/modules/account/tests/login-view-i18n.spec.ts` and `src/modules/account/tests/oauth-continue.spec.ts` cover this view.

## Notes
- A separate plain `<script>` block exists only to give the SFC a stable `name`, because `<script setup>` cannot declare one.
- The human-check widget is hidden on a first attempt. It appears only after the server refuses a login for a missing or invalid challenge token. The form stays filled in so the visitor can solve the check and submit again.
- A 401 names no field, so it appears as a blocking message next to the submit button. A 422 that names `email` appears under that field.
- The form's `remember` is a boolean checkbox, whereas the `LoginRequest` contract uses a tier. The auth store maps one to the other.
- The `.then(() => undefined)` after the redirect discards the `NavigationFailure` so the `handleSubmit` handler resolves with nothing.

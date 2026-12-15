---
source: src/modules/account/schemas.ts
source_sha256: 8cfe6a2878b449935027d45fad6afdddbe2028eb1fe4d57319e4193f18d06470
context_sha256: 9dd45e2c848d54dca6dffe46b2c43cae0ecff62f4cc04d021ac02bd071c8058c
generated_at: 2026-12-14T10:13:35.302934+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/schemas.ts

## Purpose
Defines Zod validation schemas for the account forms (login, signup, password reset). Error messages are i18n thunks resolved at parse time. Every length bound comes from the generated contract constants in `@api/schemas`, so a contract change reaches these forms through `npm run gen:api` alone.

## Key elements
- `loginPasswordSchema`: string with `min(loginBodyPasswordMin)` and `max(loginBodyPasswordMax)`. Errors are `users-form.password-required` and `users-form.password-max`.
- `signupPasswordConfirmSchema`: string with `min(signupBodyPasswordConfirmMin)`. Error is `users-form.password-confirm-required`.
- `resetPasswordConfirmSchema`: string with `min(confirmPasswordResetBodyPasswordConfirmMin)`. Error is `users-form.password-confirm-required`.

## Relationships
- Imports `z` from `zod`, `translate` from `@/i18n`, and the length constants from `@api/schemas`.
- Consumed by the views `src/modules/account/views/Login.vue`, `src/modules/account/views/Signup.vue`, and `src/modules/account/views/PasswordResetConfirm.vue`, which are the login, signup, and reset-confirm forms.
- `src/modules/account/tests/schemas.spec.ts` is the spec for this file.

## Notes
- Never hardcode length numbers here. Use the generated constants from `@api/schemas`.
- Messages use the Zod `error: () => translate(...)` form, so translation happens at parse time and follows the current locale.
- The confirm schemas only check minimum length. Equality with the first password field is deliberately left to each form's own refine.
- The signup and reset confirm schemas share the same message key but use different contract constants.

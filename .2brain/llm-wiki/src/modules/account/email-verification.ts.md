---
source: src/modules/account/email-verification.ts
generated_at: 2026-12-14T10:12:26.556175+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/email-verification.ts

## Purpose
Holds the account module's verification-mail resend logic. It wraps the API resend call and provides one helper for reading the server's 429 cooldown, which both resend endpoints return under the same error code. The functions are plain and stateless, so nothing here is a store.

## Key elements
- `emailVerifyResendRetryAfter(error)` returns the server's cooldown in seconds from a verification-mail 429, or `undefined` if the rejection was something else. It calls `getRetryAfter` with `ERROR_CODES.EMAIL_VERIFY_RESEND_TOO_SOON`.
- `resendEmailVerification()` asks for the address-verification email to be sent again. It wraps the `resendEmailVerification` API call from `@api` and resolves to the `resendAfter` value, the server's cooldown in seconds.

## Relationships
- **`src/modules/account/components/AppVerificationBanner.vue`**: the shell banner. The file's docs name it as the caller of `POST /account/email-verification/resend`, and `resendEmailVerification` is described as its one action.
- **`src/modules/account/views/Profile.vue`**: the profile page. The docs name it as the caller of `POST /account/email-change/resend`. That endpoint uses the same 429 code, so `emailVerifyResendRetryAfter` serves it too.
- **`src/modules/account/index.ts`**: a neighbor in the module graph. Nothing in this file shows how the two connect.
- Also depends on `@api` (resend call), `@api/error-codes` (`ERROR_CODES`), and an `envelope.ts` HTTP infrastructure module (`getRetryAfter`).

## Notes
- The cooldown value always comes from the server. A caller that counts down the returned number never hits the 429 inside that window.
- `emailVerifyResendRetryAfter` lives here, next to the first resend call, even though the email-change endpoint also uses it.

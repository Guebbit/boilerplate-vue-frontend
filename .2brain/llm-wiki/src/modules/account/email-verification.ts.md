---
source: src/modules/account/email-verification.ts
source_sha256: 78fdd5cf08e42a9179b51076d4f8a6cf9a83e1c3e3c4f11d7fa2fb58c9fa972a
context_sha256: 89816779d48e9c9a734aea62e2285b1fd2789c6a370378f29507d174c9580cb5
generated_at: 2026-12-19T06:11:58.795483+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/email-verification.ts

## Purpose
Small set of stateless functions for resending the address-verification email and interpreting the server's "resend too soon" (429) rejection. Both verification-mail resend endpoints answer with the same error code, so the shared parser lives here. The module doc states nothing here holds state, so nothing here is a store.

## Key elements
- `emailVerifyResendRetryAfter(error)` — Takes a rejected value from a verification-mail send. Returns the server's cooldown in seconds if the error carries `ERROR_CODES.EMAIL_VERIFY_RESEND_TOO_SOON`, or `undefined` for any other rejection. It delegates to `getRetryAfter`.
- `resendEmailVerification()` — Calls the API's `resendEmailVerification` (`@api`) and resolves to its `resendAfter` value, the server-provided cooldown in seconds. It is the shell banner's one action.

## Relationships
- `src/modules/account/components/AppVerificationBanner.vue` — The banner is the consumer of `resendEmailVerification` (`POST /account/email-verification/resend`).
- `src/modules/account/views/Profile.vue` — The profile page uses the `POST /account/email-change/resend` endpoint, which answers the same 429 code. That is why `emailVerifyResendRetryAfter` is shared.
- `src/modules/account/index.ts` — Module entry point in the same directory.
- Also depends on `@api` (the resend call), `@api/error-codes` (`ERROR_CODES`), and `getRetryAfter` from the HTTP envelope helper.

## Notes
- The cooldown is always the server's number, never a client-side one. A caller that counts down from the returned value should never hit the 429 inside that window.
- `emailVerifyResendRetryAfter` is not specific to the banner. Despite living beside `resendEmailVerification`, it also covers the email-change resend.

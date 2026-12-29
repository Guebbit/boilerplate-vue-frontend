---
source: src/modules/account/email-verification.ts
source_sha256: dce7edd52e0a35b4de59e7e2523efd203f8d2957d48b88eef0ff04ba9b6b2270
context_sha256: 89816779d48e9c9a734aea62e2285b1fd2789c6a370378f29507d174c9580cb5
generated_at: 2026-12-29T05:57:54.152368+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/account/email-verification.ts

## Purpose
Small set of stateless helper functions for the email-verification resend flow. They wrap the resend API call and classify the two errors a verification-mail send can be rejected with: the resend cooldown (429) and "already verified". The module doc states that nothing here holds state, so nothing here is a store.

## Key elements
- `emailVerifyResendRetryAfter(error)` returns the server-provided cooldown in seconds from an `EMAIL_VERIFY_RESEND_TOO_SOON` rejection, or `undefined` for any other error. It delegates to `getRetryAfter` from `@/infrastructure/http/envelope.ts`.
- `isAlreadyVerified(error)` returns `true` when the error carries the `EMAIL_ALREADY_VERIFIED` code, checked with `hasErrorCode`. This happens when the address was verified in another tab or on another device, so the current tab's record is stale.
- `resendEmailVerification()` calls the API's `resendEmailVerification` and resolves to its `resendAfter` value, the server's cooldown in seconds.

## Relationships
- Imports the API call from `@api`, `ERROR_CODES` from `@api/error-codes`, `getRetryAfter` from the HTTP envelope module, and `hasErrorCode` from the error utilities.
- The doc comments say `resendEmailVerification` is the shell banner's one action, which matches `AppVerificationBanner.vue`.
- The doc comments say `emailVerifyResendRetryAfter` is also used by the profile page (`Profile.vue`). That page calls `POST /account/email-change/resend`, which answers with the same error code.
- `index.ts` is a neighbor in the same module in the dependency graph. The file content doesn't show how the two connect.

## Notes
- `EMAIL_VERIFY_RESEND_TOO_SOON` covers both `POST /account/email-verification/resend` and `POST /account/email-change/resend`. The retry-after helper sits in this file because of the first endpoint, but it also serves the second.
- The cooldown comes from the server and is never computed by the client. A caller that counts down the returned number should never see the 429 inside that window.

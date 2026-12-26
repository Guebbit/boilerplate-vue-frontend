---
source: tests/unit/infrastructure/http/antibot.spec.ts
source_sha256: d16963a8940d6d13515fdfad6e10a962a05a09d87f0faab3449a52cd45b5120e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:28:08.395815+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form submit goes through. They also cover `isAntibotVerificationFailed`, the check login and payment use on a 401 to decide whether to retry.

## Key elements
- **`withAntibotToken` tests**
  - With no token, the options object is returned unchanged. It is the same reference, and `undefined` stays `undefined`.
  - With a token, the result has an `antibot-challenge-token` header set to that token.
  - The caller's existing headers (e.g. `X-Custom`) are kept next to the new header.
  - The caller's other options, such as `onUploadProgress`, are kept next to the new header.
- **`isAntibotVerificationFailed` tests**
  - Returns `true` for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - Returns `false` for a different code such as `REAUTH_REQUIRED`.
  - Returns `false` for values with no structured error, such as `undefined` or a plain `Error`.
- **`onUploadProgress`**: a no-op function used as a stand-in for a per-call option, such as the one `signup` attaches.

## Relationships
This file has no graph neighbors. Its only import is the module under test, `src/infrastructure/http/antibot.ts` (imported as `@/infrastructure/http/antibot.ts`). The header comment says login and payment read the retry signal, and that gated forms (including `signup`) use the merge. The test file doesn't import any of those callers.

## Notes
- The no-token tests check identity with `toBe`, so the helper must return the original options object and not a copy.
- The header name `antibot-challenge-token` and the error code `ANTIBOT_VERIFICATION_FAILED` are matched as exact strings.

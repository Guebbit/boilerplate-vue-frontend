---
source: tests/unit/infrastructure/http/antibot.spec.ts
source_sha256: d16963a8940d6d13515fdfad6e10a962a05a09d87f0faab3449a52cd45b5120e
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:53:10.302709+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form submit goes through. They also cover `isAntibotVerificationFailed`, the signal login and payment read off a 401 to decide whether to retry.

## Key elements
- **`withAntibotToken` suite**
  - With no token, the options object is returned unchanged. It is the same reference, checked with `toBe`.
  - With neither a token nor options, the result is `undefined`.
  - With a token, the result is `{ headers: { 'antibot-challenge-token': <token> } }`.
  - The caller's other headers (e.g. `X-Custom`) are kept next to the antibot header.
  - Non-header options such as `onUploadProgress` are preserved by reference alongside the header.
- **`isAntibotVerificationFailed` suite**
  - Returns `true` only for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - Returns `false` for other structured errors (e.g. `REAUTH_REQUIRED`).
  - Returns `false` for `undefined` and for a plain `Error`.
- **`onUploadProgress`**: a no-op function used as a stand-in for a real per-call option, such as the one `signup` attaches.

## Relationships
There are no graph neighbors. The file imports only `vitest` and the module under test, which it references through the `@/infrastructure/http/antibot.ts` alias.

## Notes
- The header name the tests expect is `antibot-challenge-token`.
- The refusal code is matched exactly. The tests show that other codes and non-structured errors do not trigger it.

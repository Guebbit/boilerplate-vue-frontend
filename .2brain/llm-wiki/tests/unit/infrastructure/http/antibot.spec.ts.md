---
source: tests/unit/infrastructure/http/antibot.spec.ts
generated_at: 2026-12-19T04:39:37.090675+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form submit goes through. They also cover `isAntibotVerificationFailed`, the check login and payment use on a 401 to decide whether to retry.

## Key elements
- **`withAntibotToken` suite**
  - With no token, the options object comes back as the same reference (`toBe`).
  - With no token and no options, the result is `undefined`.
  - With a token, the result is `{ headers: { 'antibot-challenge-token': <token> } }`.
  - Headers the caller already set (e.g. `X-Custom`) are kept next to the antibot header.
  - Other options, such as `onUploadProgress`, are kept alongside the new header.
- **`isAntibotVerificationFailed` suite**
  - It returns `true` only for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - It returns `false` for other structured error codes (e.g. `REAUTH_REQUIRED`).
  - It returns `false` for `undefined` or a plain `Error`.
- **`onUploadProgress`**: a no-op function used as a stand-in for a real per-call option, such as the one `signup` attaches.

## Relationships
This file has no graph neighbors. Its only import is `withAntibotToken` and `isAntibotVerificationFailed` from the module under test, `src/infrastructure/http/antibot.ts` (imported through the `@/` alias).

## Notes
- The header name the tests expect is `antibot-challenge-token`. The failure code they expect is `ANTIBOT_VERIFICATION_FAILED`.
- The unchanged-options test asserts reference identity, not just deep equality.

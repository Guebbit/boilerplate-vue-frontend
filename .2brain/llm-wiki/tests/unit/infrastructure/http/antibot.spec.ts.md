---
source: tests/unit/infrastructure/http/antibot.spec.ts
generated_at: 2026-12-15T05:31:18.212703+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form's submit goes through. They also cover `isAntibotVerificationFailed`, the retry signal that login and payment read off a 401.

## Key elements
- **`onUploadProgress`**: a no-op function used as a stand-in for a real per-call option, such as the one `signup` attaches.
- **`describe('withAntibotToken')`**: five cases.
  - With no token, the options object is returned unchanged. The test checks this by identity (`toBe`).
  - With no token and no options, the result is `undefined`.
  - With a token, the result is `{ headers: { 'antibot-challenge-token': token } }`.
  - The caller's other headers, such as `X-Custom`, are kept next to the new header.
  - Non-header options, such as `onUploadProgress`, are preserved by reference alongside the header.
- **`describe('isAntibotVerificationFailed')`**: three cases.
  - It returns `true` only for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - It returns `false` for a different code (`REAUTH_REQUIRED`).
  - It returns `false` for `undefined` and for a plain `Error`.

## Relationships
This file has no graph neighbors. It imports the helpers under test from `@/infrastructure/http/antibot.ts` (the `@/` alias). The comments say the helpers are used by gated form submits (signup, login, payment), but those callers are not exercised here.

## Notes
- The header name is `antibot-challenge-token`. The refusal code is `ANTIBOT_VERIFICATION_FAILED`.
- The tests only assert on the shape of the `errors` array and its `code`. They don't use real HTTP or Axios error objects.

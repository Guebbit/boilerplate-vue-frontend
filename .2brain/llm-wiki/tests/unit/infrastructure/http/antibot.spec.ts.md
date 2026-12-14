---
source: tests/unit/infrastructure/http/antibot.spec.ts
generated_at: 2026-12-14T09:02:33.288912+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form submit goes through. They also cover `isAntibotVerificationFailed`, the retry signal that login and payment read off a 401.

## Key elements
- **`onUploadProgress`**: a no-op function used as a stand-in for a real per-call option, such as the one `signup` attaches.
- **`describe('withAntibotToken')`**: tests that:
  - With no token, the options object is returned unchanged (same reference). With neither token nor options, `undefined` is returned.
  - With a token, the result carries the header `antibot-challenge-token: <token>`.
  - The caller's other headers (e.g. `X-Custom`) are kept next to the antibot header.
  - Non-header options (e.g. `onUploadProgress`) are kept alongside the header.
- **`describe('isAntibotVerificationFailed')`**: tests that:
  - It returns `true` for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - It returns `false` for any other structured error code (e.g. `REAUTH_REQUIRED`).
  - It returns `false` for values with no structured error (`undefined`, a plain `Error`).

## Relationships
This file has no graph neighbors. It imports the module under test via the `@/infrastructure/http/antibot.ts` alias, plus `vitest`.

## Notes
- The no-token case asserts reference identity (`toBe`), so the helper must not copy the options when there is no token.
- The tests pin the header name `antibot-challenge-token` and the error code `ANTIBOT_VERIFICATION_FAILED` as literals.

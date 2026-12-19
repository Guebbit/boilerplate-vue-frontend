---
source: tests/unit/infrastructure/http/antibot.spec.ts
generated_at: 2026-12-19T06:36:33.557409+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form submit goes through. They also cover `isAntibotVerificationFailed`, the check that login and payment use on a 401 to decide whether to retry.

## Key elements
- **`describe('withAntibotToken')`** covers these cases:
  - With no token, the options object comes back unchanged (same reference). With neither token nor options, the result is `undefined`.
  - With a token, the result is `{ headers: { 'antibot-challenge-token': <token> } }`.
  - Other caller headers, such as `X-Custom`, are kept next to the antibot header.
  - Non-header options, such as `onUploadProgress`, are kept alongside the header.
- **`describe('isAntibotVerificationFailed')`** covers these cases:
  - It returns `true` for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - It returns `false` for any other structured error code, e.g. `REAUTH_REQUIRED`.
  - It returns `false` for `undefined` and for a plain `Error`.
- **`onUploadProgress`**: a no-op function used as a stand-in for a real per-call option, like the one `signup` attaches.

## Relationships
The file has no dependency-graph neighbors. It imports the module under test, `src/infrastructure/http/antibot.ts`, through the `@/infrastructure/http/antibot.ts` alias.

## Notes
- The tests check that the "no token" path returns the same options reference (`toBe`). The header-merge cases use deep equality (`toEqual`).
- The header name is `antibot-challenge-token`, and the failure code is `ANTIBOT_VERIFICATION_FAILED`. The tests rely on both strings exactly.

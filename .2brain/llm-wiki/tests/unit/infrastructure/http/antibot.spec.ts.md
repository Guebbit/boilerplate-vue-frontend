---
source: tests/unit/infrastructure/http/antibot.spec.ts
generated_at: 2026-12-14T12:17:30.828114+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/antibot.spec.ts

## Purpose
Vitest unit tests for the antibot helpers in `src/infrastructure/http/antibot.ts`. They cover `withAntibotToken`, the header merge that every gated form submit goes through, and `isAntibotVerificationFailed`, the check login and payment use on a 401 to decide whether to retry.

## Key elements
- **`withAntibotToken` tests**
  - With no token, the options come back unchanged. They are the same object reference (`toBe`), or `undefined` if no options were passed.
  - With a token, the result has `headers: { 'antibot-challenge-token': <token> }`.
  - The caller's existing headers (e.g. `X-Custom`) are kept next to the new one.
  - Other options, such as `onUploadProgress`, are kept next to the header. The test checks that the reference is preserved.
- **`isAntibotVerificationFailed` tests**
  - It returns `true` only for `{ errors: [{ code: 'ANTIBOT_VERIFICATION_FAILED' }] }`.
  - It returns `false` for a different code (`REAUTH_REQUIRED`), for `undefined`, and for a plain `Error`.
- **`onUploadProgress`**: a no-op stand-in for a real per-call option, such as the one `signup` attaches.

## Relationships
The file imports only `vitest` and the module under test, which it references through the `@/infrastructure/http/antibot.ts` import alias. The dependency graph lists no neighbors.

## Notes
- The header name `antibot-challenge-token` and the error code `ANTIBOT_VERIFICATION_FAILED` are asserted as literal strings, so renaming either one breaks these tests.
- The tests don't cover a token combined with `undefined` options and a non-empty header set beyond the cases above. They also don't cover malformed `errors` shapes, such as an empty array.

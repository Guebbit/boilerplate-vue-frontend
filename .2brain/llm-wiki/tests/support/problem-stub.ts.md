---
source: tests/support/problem-stub.ts
source_sha256: 70839081785696723c3aeef71f3c38f9bde9b3a17211205b77c2a6746a9f4c4a
context_sha256: e1ea4e77e84495c005c9e1a4d1d81ba412beadcad89108f18fd87e8edb0b2a4f
generated_at: 2026-12-29T06:18:39.309940+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/problem-stub.ts

## Purpose
Builds stubbed backend failure responses for Cypress tests so they match the shape the real backend sends. A hand-typed `{ … }` can drift from what `rejectResponse` produces. A page reading `errors[0].message` would then pass against a shape the backend never sends. The stub is typed against the contract's `ErrorCode` list to prevent that. `declaredStatuses`, a Node task in `cypress.config.ts`, covers the other half. It refuses a status the contract does not list for the operation.

## Key elements
- `rejectEnvelope(status, code, message = code)` returns a `RejectResponse`. It sets `statusCode` to `status` and the `content-type` header to `application/problem+json`. The body has `type: 'about:blank'`, `title` (the English reason phrase for the status), `status`, `detail` (the message), and `errors: [{ code, message }]`.
- `PROBLEM_MEDIA_TYPE` is the constant `'application/problem+json'` (RFC 9457).
- `ProblemBody` is a hand-written copy of the contract's `Problem` type.
- `RejectResponse` is the part of a `cy.intercept` static response that a reject uses: `statusCode`, `headers` and `body`.
- `REASON_PHRASES` is an internal map from status to phrase. It covers 400, 401, 403, 404, 409, 412, 413, 422, 429, 500 and 503.

## Relationships
- Imports the `ErrorCode` type from `contracts/rest.generated/error-codes`. A mistyped code therefore fails to compile.
- `tests/unit/scripts/e2e/problem-stub.spec.ts` is the unit spec for this module. The file's comments also say the envelope unit spec assigns a stub's body to the generated `Problem`, so a member the contract adds fails there.
- `tests/support/e2e/envelope.ts` and `tests/support/e2e/action-table.ts` are neighbors in the graph.
- The Cypress specs `src/modules/account/tests/e2e/auth.cy.ts`, `ac4-my-laptop-was-stolen.cy.ts` and `fr6-too-many-attempts.cy.ts` are also neighbors. They are the e2e tests in the graph around this helper.

## Notes
- `ProblemBody` is written out by hand. Importing the generated `Problem` would pull the whole app in through `contracts/rest.generated/index.ts` and into the Cypress project. The unit spec guards against drift instead.
- A status missing from `REASON_PHRASES` gets `String(status)` as its `title`.
- `rejectEnvelope` does not check that the status is declared for the operation. `declaredStatuses` does that.

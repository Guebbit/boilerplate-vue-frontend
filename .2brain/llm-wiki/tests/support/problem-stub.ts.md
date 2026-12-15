---
source: tests/support/problem-stub.ts
source_sha256: 70839081785696723c3aeef71f3c38f9bde9b3a17211205b77c2a6746a9f4c4a
context_sha256: bd30206eee26e7e8c7da39df2dc4df956a758974855a2b96a0ac6b451798efe4
generated_at: 2026-12-14T12:02:23.967182+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/problem-stub.ts

## Purpose
Builds stubbed failure responses for Cypress tests so they have the same shape as the backend's real refusals (RFC 9457 problem details). A hand-typed stub can drift from what the backend sends. A page could then pass against a shape the backend never produces. This file builds the stub from one place, typed on the contract's `ErrorCode` list.

## Key elements
- `rejectEnvelope(status, code, message = code)` builds a `RejectResponse` with these parts:
  - `statusCode` set to `status`.
  - A `content-type` header of `application/problem+json`.
  - A `ProblemBody`. Its `type` is `about:blank` and its `title` is the English reason phrase for the status. Its `detail` is `message`. Its `errors` holds one `{ code, message }` item.
- `PROBLEM_MEDIA_TYPE` is the constant `'application/problem+json'`.
- `ProblemBody` is a hand-written copy of the contract's `Problem` shape: `type`, `title`, `status`, `detail` and `errors`.
- `RejectResponse` is the part of a `cy.intercept` static response that a reject uses: `statusCode`, `headers` and `body`.
- `REASON_PHRASES` is a private map from status codes to RFC 9110 phrases. It covers 400, 401, 403, 404, 409, 412, 413, 422, 429, 500 and 503.

## Relationships
- Imports the `ErrorCode` type from the contract's generated error codes. A mistyped code therefore fails to compile.
- The header comment says `declaredStatuses`, a Node task, is the other half of this check. It refuses a status the contract does not list for the operation.
- The `ProblemBody` comment says the envelope unit spec assigns a stub's body to the generated `Problem`. A member added to the contract would fail there.
- The listed neighbors are `tests/support/e2e/envelope.ts`, `tests/support/e2e/action-table.ts`, `tests/unit/scripts/e2e/problem-stub.spec.ts`, `src/modules/account/tests/e2e/auth.cy.ts` and `tests/e2e/specs/journeys/fr6-too-many-attempts.cy.ts`. They sit next to this file in the dependency graph. The file's own content does not say how each one uses it.

## Notes
- `ProblemBody` is written out on purpose. Importing the generated `Problem` would pull the whole app in through the contract's generated index and into the Cypress project.
- A status missing from `REASON_PHRASES` gets its number as a string for `title`, for example `"418"`.
- `rejectEnvelope` does not check that `status` is declared for the operation. That check happens in the Node task.

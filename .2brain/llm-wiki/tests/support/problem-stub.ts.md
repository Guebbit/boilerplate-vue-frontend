---
source: tests/support/problem-stub.ts
source_sha256: 70839081785696723c3aeef71f3c38f9bde9b3a17211205b77c2a6746a9f4c4a
context_sha256: 9614badd3b97356b197299343d3653cfd8c2e57a642af3678783df63b8e1273e
generated_at: 2026-12-14T08:50:42.046985+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/problem-stub.ts

## Purpose
Builds stubbed failure responses for Cypress tests that match what the backend's `rejectResponse` produces (RFC 9457 problem details). A hand-typed stub can drift from the real shape, so a page could pass against a body the backend never sends. Building every stub here, typed on the contract's error-code list, keeps them honest.

## Key elements
- `rejectEnvelope(status, code, message = code)`: returns a `RejectResponse` with `statusCode`, an `application/problem+json` content-type header, and a `ProblemBody`. `title` comes from the reason-phrase table (falling back to `String(status)`), `detail` is the message, and `errors` holds one `{ code, message }` item.
- `ProblemBody`: hand-written interface of the contract's `Problem` (`type: 'about:blank'`, `title`, `status`, `detail`, `errors[]`). `code` is typed as the generated `ErrorCode`, so a typo fails to compile.
- `RejectResponse`: the part of a `cy.intercept` static response that a reject uses (`statusCode`, `headers`, `body`).
- `PROBLEM_MEDIA_TYPE`: the `'application/problem+json'` constant.
- `REASON_PHRASES` (not exported): English RFC 9110 phrases for 400, 401, 403, 404, 409, 412, 413, 422, 429, 500 and 503.

## Relationships
- `tests/unit/scripts/e2e/problem-stub.spec.ts` is the unit spec for this file. Per the file's comments, the envelope unit spec assigns a stub's body to the generated `Problem`, so a member the contract adds fails there.
- `tests/support/e2e/envelope.ts` and `tests/support/e2e/action-table.ts` are graph neighbors. The file's contents don't show how they use it.

## Notes
- `ProblemBody` is written out by hand on purpose. Importing the generated `Problem` would pull the whole app into the Cypress project.
- A status missing from `REASON_PHRASES` gets its number as the `title`. The status is not validated here; the file's comments say a Node task named `declaredStatuses` refuses a status the contract doesn't list for the operation.

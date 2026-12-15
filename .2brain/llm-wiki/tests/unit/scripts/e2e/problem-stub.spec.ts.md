---
source: tests/unit/scripts/e2e/problem-stub.spec.ts
source_sha256: 3fc8e1742eb452a3a88f6428a2f61550dea7d641b1eab22426de95aacd612a33
context_sha256: 3cf5d3a8665c4490539c65b993ef44916f0887f599fd9e6d1be4c748fb26a6d9
generated_at: 2026-12-14T12:34:39.535496+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/problem-stub.spec.ts

## Purpose
Vitest unit test for the Cypress stub builder `rejectEnvelope`. It checks that the stub's response body is assignable to the generated `Problem` type from the contract. It also checks that the response carries the `application/problem+json` media type the client expects.

## Key elements
- `describe('rejectEnvelope')` has a single test: "builds problem details of the contract, served as application/problem+json".
- The test calls `rejectEnvelope(422, 'VALIDATION_ERROR', 'Not an email')` and assigns `response.body` to a variable typed `Problem`. This assignment is a compile-time check. If `Problem` gains or requires members that the stub lacks, type-check fails.
- Runtime assertions:
  - `statusCode` is `422`.
  - `headers['content-type']` equals `PROBLEM_MEDIA_TYPE`.
  - The body equals `{ type: 'about:blank', title: 'Unprocessable Content', status: 422, detail: 'Not an email', errors: [{ code: 'VALIDATION_ERROR', message: 'Not an email' }] }`.

## Relationships
- Imports `PROBLEM_MEDIA_TYPE` and `rejectEnvelope` from `tests/support/problem-stub.ts`, the module under test.
- Imports the `Problem` type from `@types` (the generated contract types) as a type-only import.

## Notes
- The type annotation does the contract checking, so it matters at type-check time, not only at test runtime.
- The `title` is derived from the status code (422 gives "Unprocessable Content"). The test asserts this value but does not show how it is derived.

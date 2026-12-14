---
source: tests/unit/scripts/e2e/problem-stub.spec.ts
source_sha256: 3fc8e1742eb452a3a88f6428a2f61550dea7d641b1eab22426de95aacd612a33
context_sha256: 3cf5d3a8665c4490539c65b993ef44916f0887f599fd9e6d1be4c748fb26a6d9
generated_at: 2026-12-14T09:18:38.306928+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/problem-stub.spec.ts

## Purpose
A Vitest unit test that guards the Cypress stub builder `rejectEnvelope`. It checks that the stub's response body stays assignable to the generated `Problem` type and that the response carries the problem media type the client expects.

## Key elements
- `describe('rejectEnvelope')` with a single test: builds a response via `rejectEnvelope(422, 'VALIDATION_ERROR', 'Not an email')`.
- Type check: `const body: Problem = response.body;` makes the assignment itself the contract check. If `Problem` adds or requires members the stub lacks, type-checking fails.
- Runtime assertions:
  - `statusCode` is `422`.
  - `headers['content-type']` equals `PROBLEM_MEDIA_TYPE`.
  - `body` deep-equals:
    ```
    {
      type: 'about:blank',
      title: 'Unprocessable Content',
      status: 422,
      detail: 'Not an email',
      errors: [{ code: 'VALIDATION_ERROR', message: 'Not an email' }]
    }
    ```
  - The `title` is derived from the status, and `detail` is the message.

## Relationships
- Imports `PROBLEM_MEDIA_TYPE` and `rejectEnvelope` from `tests/support/problem-stub.ts`, which is the code under test.
- Imports the `Problem` type from the `@types` alias (generated contract types), as a type-only import.

## Notes
- The test's value comes partly from type-checking, not only runtime assertions. A type-check pass, not just a Vitest run, is needed to catch contract drift.
- The test names `application/problem+json` as the expected media type, but it compares against the `PROBLEM_MEDIA_TYPE` constant rather than a literal.

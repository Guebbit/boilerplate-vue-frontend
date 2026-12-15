---
source: tests/unit/infrastructure/http/problem.spec.ts
generated_at: 2026-12-15T05:33:26.766459+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/problem.spec.ts

## Purpose
Vitest unit tests for `readProblemBody` and `syntheticProblem`, imported from the `@/infrastructure/http/problem.ts` module alias. Together these cover how the HTTP client handles problem details it did not parse itself. `readProblemBody` reads a refusal that axios left as text or a Blob (a `responseType` that skips its JSON parse). `syntheticProblem` builds a problem when no server answered.

## Key elements
- `TOO_LARGE`: a 422 problem fixture built with `aProblem`. It has one error, `ORDER_EXPORT_TOO_LARGE` / "Too many rows", and stands in for an orders-export refusal.
- `PROBLEM_HEADERS`: a `content-type` of `application/problem+json; charset=utf-8`.
- `readProblemBody` tests. All of them are promise-returning:
  - Text data is parsed and equals `TOO_LARGE`.
  - A Blob of type `application/problem+json` is parsed and equals `TOO_LARGE`.
  - A `text/csv` Blob is returned as the same Blob (`toBe`), even if its bytes could look like a problem.
  - Text that has the problem content-type but is not valid JSON is returned unchanged (`'not json'`).
  - An already-parsed object is returned as the same reference.
- `syntheticProblem(status, title, code, message)` test: `syntheticProblem(0, 'Network Error', 'TIMEOUT', 'Timed out')` yields `{ type: 'about:blank', title, status: 0, detail: message, errors: [{ code, message }] }`. The single error item's message is also the `detail`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the `TOO_LARGE` fixture. It calls `aProblem(422, [{ code, message }])`.

## Notes
- The tests show that content-type alone does not decide parsing. A file Blob with a non-problem type is left alone, and problem-typed text that fails JSON parsing is passed back instead of throwing.

---
source: tests/unit/infrastructure/http/problem.spec.ts
generated_at: 2026-12-14T09:05:32.254980+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/problem.spec.ts

## Purpose
Vitest unit tests for `readProblemBody` and `syntheticProblem` from `src/infrastructure/http/problem.ts` (imported through the `@/infrastructure/http/problem.ts` alias). These two functions cover how the HTTP client handles problem details (error bodies) it did not parse itself. `readProblemBody` reads a refusal that axios delivered as text or a Blob, which happens when a `responseType` skips axios's JSON parse. `syntheticProblem` builds a problem when nothing answered.

## Key elements
- `TOO_LARGE`: a shared fixture built with `aProblem(422, [{ code: 'ORDER_EXPORT_TOO_LARGE', message: 'Too many rows' }])`. It stands in for an orders export refused for being over the cap.
- `PROBLEM_HEADERS`: a `content-type` header of `application/problem+json; charset=utf-8`.
- `describe('readProblemBody')` cases, each passing `{ data, headers }`, with the result awaited as a promise:
  - A JSON string is parsed into the problem.
  - A `Blob` of type `application/problem+json` is parsed into the problem.
  - A `text/csv` Blob with a `text/csv` content-type is returned as the same Blob instance (`toBe`). A file's bytes are not treated as a problem.
  - Text that claims to be a problem but is not valid JSON (`'not json'`) is returned unchanged.
  - An already-parsed object is returned as the same reference.
- `describe('syntheticProblem')`: `syntheticProblem(0, 'Network Error', 'TIMEOUT', 'Timed out')` yields `{ type: 'about:blank', title: 'Network Error', status: 0, detail: 'Timed out', errors: [{ code: 'TIMEOUT', message: 'Timed out' }] }`. The single error item carries the same message as the detail.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the `TOO_LARGE` problem fixture.
- Tests the `readProblemBody` and `syntheticProblem` exports of `src/infrastructure/http/problem.ts`.

## Notes
- The tests return the promise chain instead of using `async`/`await`.
- Whether a body is read as a problem appears to depend on the content-type. The CSV case is sent with `text/csv` headers and comes back untouched, while the non-JSON case is sent with problem headers and also comes back as the original text.

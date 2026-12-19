---
source: tests/unit/infrastructure/http/problem.spec.ts
generated_at: 2026-12-19T04:41:51.152741+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/problem.spec.ts

## Purpose
Vitest unit tests for `readProblemBody` and `syntheticProblem` from `src/infrastructure/http/problem.ts`. These are the two ways the HTTP client handles problem details it did not parse itself. `readProblemBody` reads a refusal that axios returned as text or a Blob, which happens when a `responseType` skips axios's JSON parse. `syntheticProblem` builds a problem when nothing answered.

## Key elements
- `TOO_LARGE`: a fixture problem built with `aProblem(422, [{ code: 'ORDER_EXPORT_TOO_LARGE', message: 'Too many rows' }])`. It stands for an orders export refused for being over the cap.
- `PROBLEM_HEADERS`: a `content-type` of `application/problem+json; charset=utf-8`, used for the refusal responses.
- `describe('readProblemBody')` covers five cases:
  - A JSON string body is parsed into the problem.
  - A `Blob` of type `application/problem+json` is parsed into the problem.
  - A `text/csv` Blob is returned as the same Blob instance, untouched, since a file is not a problem.
  - Text that has the problem content type but is not valid JSON (`'not json'`) is returned unchanged.
  - An already-parsed object is returned as the same reference.
- `describe('syntheticProblem')` has one case. `syntheticProblem(0, 'Network Error', 'TIMEOUT', 'Timed out')` should equal `{ type: 'about:blank', title: 'Network Error', status: 0, detail: 'Timed out', errors: [{ code: 'TIMEOUT', message: 'Timed out' }] }`. It has one error item, and that item's message is also the `detail`.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the `TOO_LARGE` problem.
- Tests `readProblemBody` and `syntheticProblem` from `src/infrastructure/http/problem.ts`, which is imported through the `@/` alias.

## Notes
- `readProblemBody` returns a Promise, so each test returns it instead of using `async`/`await`.
- For the `readProblemBody` tests that expect unchanged output (the CSV Blob, the non-JSON text and the parsed object), the assertions use `toBe` for identity. The tests that expect a parsed problem use `toEqual`.
- Only the CSV test passes a non-problem `content-type`, and it expects the Blob to be left alone.

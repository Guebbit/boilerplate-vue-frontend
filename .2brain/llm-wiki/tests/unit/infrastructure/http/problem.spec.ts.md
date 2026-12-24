---
source: tests/unit/infrastructure/http/problem.spec.ts
source_sha256: 8643a610f0d1cb601c2348fa4f1e6066a58e79f00443bc3dee351cf5bd52300d
context_sha256: 60e89e60e846750cf5595663650392ffbc337b0f4ee259b49ab2b358d76dfdf3
generated_at: 2026-12-24T04:24:52.716219+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/problem.spec.ts

## Purpose
Vitest unit tests for `readProblemBody` and `syntheticProblem` from `src/infrastructure/http/problem.ts`. These are the two ways the HTTP client handles problem details it did not parse itself. The first reads a refusal that axios delivered as text or a Blob, which happens when a `responseType` skips axios's JSON parse. The second builds a problem when nothing answered.

## Key elements
- `TOO_LARGE`: a shared fixture built with `aProblem(422, [{ code: 'ORDER_EXPORT_TOO_LARGE', message: 'Too many rows' }])`. It models an orders export refused for being over the cap.
- `PROBLEM_HEADERS`: a `content-type` of `application/problem+json; charset=utf-8`.
- `describe('readProblemBody')` covers five cases. Each calls `readProblemBody({ data, headers })` and checks the resolved value, because the function returns a promise.
  - Text data containing JSON is parsed into the problem (`toEqual(TOO_LARGE)`).
  - A `Blob` of type `application/problem+json` is parsed the same way.
  - A `text/csv` Blob is returned as the same Blob instance (`toBe`). A file is not treated as a problem.
  - Text with a problem content-type that is not valid JSON is returned as the original string, unread.
  - An already-parsed object is returned as the same reference.
- `describe('syntheticProblem')` has one test. `syntheticProblem(0, 'Network Error', 'TIMEOUT', 'Timed out')` returns:
  - `type: 'about:blank'`
  - `title: 'Network Error'`
  - `status: 0`
  - `detail: 'Timed out'`
  - `errors: [{ code: 'TIMEOUT', message: 'Timed out' }]`

  So the one error item's message is also the detail.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the `TOO_LARGE` problem body.

## Notes
- The content-type decides whether a body is read as a problem. A non-problem type such as `text/csv` is left alone even when the data is a Blob.
- Bodies that cannot be parsed, and bodies that are already objects, are passed through unchanged rather than throwing or being copied.

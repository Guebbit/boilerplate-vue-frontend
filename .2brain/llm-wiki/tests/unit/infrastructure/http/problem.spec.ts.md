---
source: tests/unit/infrastructure/http/problem.spec.ts
generated_at: 2026-12-14T12:20:47.566013+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/problem.spec.ts

## Purpose
Vitest unit tests for `readProblemBody` and `syntheticProblem` from `src/infrastructure/http/problem.ts`. Together these cover how the HTTP client handles problem details it did not parse itself. `readProblemBody` reads a refusal that axios delivered as text or a Blob, which happens when a `responseType` skips axios's JSON parse. `syntheticProblem` builds a problem when no server answered.

## Key elements
- `TOO_LARGE`: a fixture built with `aProblem(422, [{ code: 'ORDER_EXPORT_TOO_LARGE', message: 'Too many rows' }])`. It stands for an orders export refused for being over the cap.
- `PROBLEM_HEADERS`: a `content-type` of `application/problem+json; charset=utf-8`.
- `describe('readProblemBody')` cases:
  - Text body: JSON text with problem headers is parsed and equals `TOO_LARGE`.
  - Blob body: a `application/problem+json` Blob is parsed and equals `TOO_LARGE`.
  - File: a `text/csv` Blob with a `text/csv` header is returned as the same Blob (`toBe`), unread.
  - Invalid JSON: `'not json'` with problem headers is returned as the same string, unread.
  - Parsed object: an already-parsed object is returned as the same reference (`toBe`).
- `describe('syntheticProblem')`: `syntheticProblem(0, 'Network Error', 'TIMEOUT', 'Timed out')` yields `{ type: 'about:blank', title: 'Network Error', status: 0, detail: 'Timed out', errors: [{ code: 'TIMEOUT', message: 'Timed out' }] }`. The single error item has the same text as `detail`.

## Relationships
- `tests/support/unit/fixtures.ts`: supplies `aProblem`, which builds the `TOO_LARGE` problem fixture.
- Under test: `src/infrastructure/http/problem.ts` (imported as `@/infrastructure/http/problem.ts`), which is not listed as a graph neighbor.

## Notes
- `readProblemBody` returns a Promise. The tests chain `.then` and return the promise instead of using `async`/`await`.
- Whether a body is a problem depends on the `content-type` header, not on the content. A CSV Blob is left alone, and text that claims to be a problem but is not valid JSON is returned unchanged instead of throwing.

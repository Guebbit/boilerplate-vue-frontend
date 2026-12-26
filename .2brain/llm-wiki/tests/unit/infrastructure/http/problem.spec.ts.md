---
source: tests/unit/infrastructure/http/problem.spec.ts
source_sha256: 8643a610f0d1cb601c2348fa4f1e6066a58e79f00443bc3dee351cf5bd52300d
context_sha256: 60e89e60e846750cf5595663650392ffbc337b0f4ee259b49ab2b358d76dfdf3
generated_at: 2026-12-24T23:54:37.397717+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/problem.spec.ts

## Purpose
Vitest unit tests for `readProblemBody` and `syntheticProblem`, imported via the `@/infrastructure/http/problem.ts` alias. Together these cover how the HTTP client handles problem details it did not parse itself. `readProblemBody` handles refusals axios returned as text or a Blob, which happens when a `responseType` skips axios's JSON parse. `syntheticProblem` builds a problem when nothing answered.

## Key elements
- **`TOO_LARGE`**: a fixture problem built with `aProblem(422, [{ code: 'ORDER_EXPORT_TOO_LARGE', message: 'Too many rows' }])`.
- **`PROBLEM_HEADERS`**: a `content-type: application/problem+json; charset=utf-8` header object shared by the tests.
- **`describe('readProblemBody')`** checks that the function:
  - parses a problem body delivered as a JSON string, and equals `TOO_LARGE`;
  - parses a problem body delivered as a `Blob` of type `application/problem+json`, and equals `TOO_LARGE`;
  - returns a `text/csv` Blob unchanged (same reference), because a file's bytes are not a problem;
  - returns text that claims to be a problem but is not valid JSON as the original string (`'not json'`);
  - passes an already-parsed object through by reference.
- **`describe('syntheticProblem')`**: `syntheticProblem(0, 'Network Error', 'TIMEOUT', 'Timed out')` returns a problem with `type: 'about:blank'`, `title: 'Network Error'`, `status: 0` and `detail: 'Timed out'`. Its `errors` array holds one item, `{ code: 'TIMEOUT', message: 'Timed out' }`, so the detail and the single error message are the same text.

## Relationships
- Imports `aProblem` from `tests/support/unit/fixtures.ts` to build the `TOO_LARGE` problem.

## Notes
- `readProblemBody` takes an axios-like `{ data, headers }` object and returns a Promise. The tests chain `.then` and return the promise to vitest instead of using `async`/`await`.
- The `content-type` header appears to be what decides whether a `Blob` or string is read as a problem. A `text/csv` Blob is left alone, and the 'claims to be a problem but is not JSON' case returns the raw text instead of throwing.

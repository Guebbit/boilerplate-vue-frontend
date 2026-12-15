---
source: src/infrastructure/http/problem.ts
generated_at: 2026-12-14T09:58:02.837505+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/problem.ts

## Purpose
Builds RFC 9457 problem documents on the client for failures where no server returned one (dropped connection, bare proxy error, contract-breaking response), so downstream `catch` code always handles one shape. It also reads a real problem body that arrived as a string or Blob instead of a parsed object.

## Key elements
- `syntheticProblem(status, title, code, message)` — returns a `Problem` with `type: 'about:blank'`, the given `status` and `title`, `detail` set to `message`, and exactly one `errors` item `{ code, message }`. Use `status` `0` when nothing answered.
- `readProblemBody(response)` — takes `{ data, headers }` from a failed axios response and returns a `Promise` of the body:
  - If `content-type` is not a string starting with `application/problem+json`, it returns `data` unchanged.
  - If `data` is a string, it returns the parsed JSON, or the original string if parsing fails.
  - If `data` is a `Blob`, it reads the text and returns the parsed JSON, or the original Blob if parsing fails.
  - Any other `data` is returned as is.

## Relationships
- Imports `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts` and the `Problem` type from `@/types`; these are not graph neighbors.
- The neighbors `interceptors.ts`, `step-up.ts` and `validate.ts` sit next to it in the HTTP layer's dependency graph. This file's source does not show how they call it, so no specific interaction is described here.

## Notes
- `readProblemBody` only parses when the media type is `application/problem+json`. This is deliberate: `responseType: 'blob'` or `'text'` requests (for example the orders CSV export) skip axios's JSON parse, so their error bodies would otherwise go unread. File bytes with any other media type are never parsed.
- The `title` is English, matching the API's titles. `message` is the user-facing sentence and is used for both `detail` and the error item.
- `errors` always holds exactly one item, because the contract's `errors` is never empty.

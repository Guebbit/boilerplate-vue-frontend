---
source: src/infrastructure/http/problem.ts
source_sha256: d5ea4ee5b94e89a4ccb9fda3ef47176fef16ecba612d9ba91aaa80b4b56ff495
context_sha256: 25883133291b74fb7715b2fe7cf193753c92c43a25cca63adaccdc3129a1a1b0
generated_at: 2026-12-24T23:30:10.149552+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/problem.ts

## Purpose
Builds RFC 9457 problem documents on the client for failures where the server never returned one (dropped connection, bare proxy error, contract-breaking response). Downstream catch code can then handle a single error shape. It also reads a `application/problem+json` body that axios delivered as a string or Blob.

## Key elements
- `syntheticProblem(status, title, code, message)`: returns a `Problem` with `type: 'about:blank'`, the given `status` and `title`, `detail` set to `message`, and exactly one `errors` item `{ code, message }`. Use `status` `0` when nothing answered. `title` is English, like the API's.
- `readProblemBody(response)`: takes `{ data, headers }` and returns a `Promise<unknown>`.
  - If `content-type` is not a string starting with `application/problem+json`, it resolves with `data` unchanged.
  - If `data` is a string, it resolves with the parsed JSON, or the original string if parsing fails.
  - If `data` is a `Blob`, it reads the text and resolves with the parsed JSON, or the original Blob if parsing fails.
  - Otherwise it resolves with `data`.

## Relationships
- Imports `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts` and the `Problem` type from `@/types`. Neither is one of the HTTP-layer graph neighbors.
- The neighbors `interceptors.ts`, `step-up.ts` and `validate.ts` are in the same HTTP layer. The file's content doesn't show how they call these helpers, so this page doesn't describe those interactions.

## Notes
- `errors` always has exactly one item, because the contract says `errors` is never empty.
- `responseType: 'blob'` and `'text'` skip axios's JSON parse, so a refusal on a file download (for example the orders CSV export) would otherwise arrive unparsed. The media type is the only signal used, so a file's bytes are never parsed.
- A body that claims to be problem JSON but doesn't parse is returned as-is (the string or the Blob), not rejected.

---
source: src/infrastructure/http/problem.ts
generated_at: 2026-12-19T06:09:06.646511+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/problem.ts

## Purpose
Builds and reads RFC 9457 problem-detail documents on the client side. It covers failures where the server never returned a problem body, such as a dropped connection, a bare proxy error, or a contract-breaking response. It gives downstream catch code a single error shape. It also parses problem bodies that axios delivered as text or a Blob.

## Key elements
- `syntheticProblem(status, title, code, message)` returns a `Problem` with `type: 'about:blank'`. `message` becomes both `detail` and the message of the single `errors` item (`{ code, message }`). Use `status` `0` when nothing answered. `title` is the English status phrase.
- `readProblemBody(response)` takes `{ data, headers }` and returns a `Promise<unknown>`.
  - If `content-type` is not a string starting with `application/problem+json`, it resolves to `data` unchanged.
  - If `data` is a string, it resolves to the parsed JSON, or to the original string when parsing fails.
  - If `data` is a `Blob`, it reads `.text()` and resolves to the parsed JSON, or to the original Blob when parsing fails.
  - Any other `data` is returned as is.

## Relationships
- Imports `parseJsonSafe` from `@/infrastructure/utils/safe-storage.ts` for non-throwing parsing. This is a utility outside the HTTP neighbors.
- Imports the `Problem` type from `@/types`.
- The neighbors `interceptors.ts`, `step-up.ts` and `validate.ts` are listed as related through the dependency graph. This file's content doesn't show how they call it.

## Notes
- Every synthetic problem has exactly one `errors` item, because the API contract's `errors` is never empty.
- Only the `application/problem+json` media type triggers parsing, so a file download's bytes are never parsed. This matters for `responseType: 'blob'` or `'text'` requests, such as the orders CSV export, which skip axios's own JSON parse.
- Parse failures fall back to the raw value instead of throwing.

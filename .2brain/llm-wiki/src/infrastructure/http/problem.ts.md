---
source: src/infrastructure/http/problem.ts
source_sha256: d5ea4ee5b94e89a4ccb9fda3ef47176fef16ecba612d9ba91aaa80b4b56ff495
context_sha256: 25883133291b74fb7715b2fe7cf193753c92c43a25cca63adaccdc3129a1a1b0
generated_at: 2026-12-15T05:19:29.783393+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/problem.ts

## Purpose
Builds client-side problem documents (RFC 9457 shape, the same as the API's) for failures where no server returned one: a dropped connection, a bare proxy error, or a response that broke the contract. It also reads a real `application/problem+json` body that arrived as text or a Blob. Downstream error handlers therefore deal with a single shape.

## Key elements
- `syntheticProblem(status, title, code, message)` returns a `Problem` with `type: 'about:blank'` and the given `status` and `title`. `detail` is set to `message`. `errors` holds exactly one item, `{ code, message }`, because the contract's `errors` is never empty. Use `status` `0` when nothing answered at all.
- `readProblemBody(response)` takes `{ data, headers }` from a failed axios response and returns a `Promise<unknown>`.
  - If `content-type` isn't a string starting with `application/problem+json`, it resolves with `data` unchanged.
  - If the type matches and `data` is a string, it parses it with `parseJsonSafe`. On parse failure it falls back to the original string.
  - If the type matches and `data` is a `Blob`, it reads `.text()` and parses that. On parse failure it falls back to the original Blob.
  - Any other `data` is returned as is.

## Relationships
- Its imports are `parseJsonSafe` (a JSON parse helper from the safe-storage utilities) and the `Problem` type from `@/types`. Neither is one of the graph neighbors.
- The neighbors `interceptors.ts`, `step-up.ts` and `validate.ts` are in the same HTTP layer. This file's content shows no direct calls to or from them. Its exports are meant for code that builds or reads error bodies.

## Notes
- The media type is the only signal for parsing. File bytes (for example the orders CSV export) are never parsed, because the API sends refusals as `application/problem+json` and files as another type.
- This matters for `responseType: 'blob'` and `'text'`, which skip axios's JSON parse. Without `readProblemBody`, a refusal's `errors` would go unread.
- `title` is English, like the API's, while `message` is the user-facing sentence.

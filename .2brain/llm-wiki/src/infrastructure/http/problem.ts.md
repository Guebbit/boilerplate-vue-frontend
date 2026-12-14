---
source: src/infrastructure/http/problem.ts
generated_at: 2026-12-14T08:10:05.152462+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/problem.ts

## Purpose
Builds RFC 9457 problem documents on the client for failures where the server never sent one (dropped connection, bare proxy error, contract-breaking response). Using the same shape as the API means downstream catch code handles a single format. It also reads a problem body that axios delivered as a string or Blob.

## Key elements
- `syntheticProblem(status, title, code, message)`: returns a `Problem` with `type: 'about:blank'`, the given `status` (use `0` when nothing answered) and `title`, and `message` as `detail`. It always contains exactly one `errors` item, `{ code, message }`, because the contract's `errors` is never empty.
- `readProblemBody(response)`: takes `{ data, headers }` from a failed axios response and returns a `Promise<unknown>`.
  - If `content-type` is not a string starting with `application/problem+json`, it resolves the data untouched.
  - For a string body, it resolves `parseJsonSafe(data) ?? data`.
  - For a `Blob` body, it resolves `parseJsonSafe(await blob.text()) ?? data`, so the original Blob is returned if parsing fails.
  - Any other data resolves as is.

## Relationships
- The neighbors `interceptors.ts`, `step-up.ts` and `validate.ts` sit next to this file in the HTTP layer. This file doesn't show which of its exports they call, so no specific interaction is documented here.

## Notes
- `responseType: 'blob'` or `'text'` (e.g. the orders CSV export) skips axios's JSON parse, so the refusal arrives as a string or Blob. `readProblemBody` exists so its `errors` can still be read.
- Parsing is keyed on the media type only. File bytes are never parsed, because files arrive under a different content type.
- `title` is English, like the API's, and `message` is meant to be the user-facing sentence.
- It depends on `parseJsonSafe` (from `@/infrastructure/utils/safe-storage.ts`) and the `Problem` type (from `@/types`).

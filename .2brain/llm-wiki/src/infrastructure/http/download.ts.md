---
source: src/infrastructure/http/download.ts
source_sha256: 05943c0036fc0a0a3fb1b5ead9c25c39eaa2c42455fd5d179e70beb03ef2b1fb
context_sha256: 2003a827fcd3e0f7682c2934239b3af809fc15774ffb771093f75593707b98d5
generated_at: 2026-12-14T08:08:28.864410+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/download.ts

## Purpose
Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266), so this file turns a blob response carrying that header into a `File` bearing the server's name. Call sites then save `file.name` instead of inventing a name. It is a leaf of the http tier: it imports only the header parser (`content-disposition`) and `@guebbit/js-toolkit`, nothing from this app.

## Key elements
- `filenameOf(header)` (internal): parses a `Content-Disposition` value with `content-disposition`'s `parse` (which handles `filename*` per RFC 8187) and returns the filename. Returns `undefined` if the header is malformed (the parser throws) or names no file.
- `onDownloadResponse(response)`: axios response interceptor. If `response.data` is a `Blob` and the `content-disposition` header is a string with a usable filename, it replaces the body with `new File([blob], name, { type: blob.type })`. Otherwise it returns the response untouched.
- `saveDownload(file)`: saves a download via js-toolkit's `downloadBlob(file, file.name)`. Throws a `TypeError` if the argument is not a `File`.

## Relationships
- `src/infrastructure/http/install.ts` is the graph neighbor. The visible content of this file does not show how `install.ts` relates to it.
- Depends on `content-disposition` (`parse`) and `@guebbit/js-toolkit` (`downloadBlob`).
- The module docs say it is wired onto the shared axios instance elsewhere, as an interceptor.

## Notes
- `saveDownload` narrows with `instanceof File` and never casts. A plain `Blob` means the answer had no usable `Content-Disposition`, or the browser could not read it (see the API's CORS `exposedHeaders`). Throwing makes that visible instead of saving under an invented name.
- A malformed header is swallowed on purpose, so a download that worked is not failed. The caller keeps the plain `Blob`, and `saveDownload` will later reject it.
- `onDownloadResponse` mutates `response.data` in place and returns the same response object.
- The `try/catch` carries an ESLint `no-restricted-syntax` disable, because `parse` has no non-throwing form.

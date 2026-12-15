---
source: src/infrastructure/http/download.ts
source_sha256: 05943c0036fc0a0a3fb1b5ead9c25c39eaa2c42455fd5d179e70beb03ef2b1fb
context_sha256: 2003a827fcd3e0f7682c2934239b3af809fc15774ffb771093f75593707b98d5
generated_at: 2026-12-14T09:56:26.970866+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/download.ts

## Purpose
Client-side download support. The server names every file it sends via `Content-Disposition` (RFC 6266). This file turns a blob response carrying that header into a `File` with the server-given name, so call sites save `file.name` and never invent one. It is a leaf of the http tier: it imports only the header parser and the `downloadBlob` helper, nothing else from the app.

## Key elements
- `filenameOf(header)` (internal): parses a `Content-Disposition` value with `content-disposition`'s `parse` (handles `filename*`, RFC 8187) and returns the filename. It returns `undefined` if the header is malformed (the parser throws) or names no file.
- `onDownloadResponse(response)`: axios response interceptor. If `response.data` is a `Blob` and the `content-disposition` header is a string with a usable filename, it replaces `response.data` with `new File([blob], name, { type: blob.type })`. Otherwise it returns the response untouched.
- `saveDownload(file)`: saves a download under its server-given name through `downloadBlob(file, file.name)` from `@guebbit/js-toolkit`. It throws a `TypeError` ("The download carried no file name.") if the argument is not a `File`.

## Relationships
- Neighbor `src/infrastructure/http/install.ts` is in the same http tier. Its content isn't shown here, so this page does not describe the interaction.
- The module doc says this file is wired onto the shared axios instance elsewhere in the http tier; `onDownloadResponse` is the interceptor it supplies.

## Notes
- `saveDownload` narrows with `instanceof File` and never casts. A plain `Blob` means the answer had no usable `Content-Disposition`, or the browser couldn't read it (see the API's CORS `exposedHeaders`). Throwing makes that visible instead of hiding it behind an invented filename.
- A malformed header is swallowed on purpose: the download still succeeds and the caller gets the plain `Blob`. The `try/catch` carries an ESLint disable for `no-restricted-syntax`, because `parse` has no non-throwing form.
- The interceptor mutates `response.data` in place and returns the same response object.

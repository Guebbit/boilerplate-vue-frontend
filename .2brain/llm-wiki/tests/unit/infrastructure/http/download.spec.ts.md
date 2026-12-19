---
source: tests/unit/infrastructure/http/download.spec.ts
generated_at: 2026-12-19T04:40:14.148147+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/download.ts`. They pin down the rule that the server names every file it sends. A blob response with a named `Content-Disposition` becomes a `File` with that name. Anything the server did not name stays a plain `Blob` and cannot be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `downloadBlob` with a `vi.fn()`. jsdom cannot save through a throwaway link, so the tests check only what `downloadBlob` is called with.
- **`answered(data, disposition?)`**: helper that builds an axios-style response through `asStub<AxiosResponse>`. It sets `data` and, when a disposition is given, a lowercase `content-disposition` header.
- **`describe('onDownloadResponse')`** covers these cases:
  - A named blob becomes a `File` that keeps its name, MIME type and bytes.
  - An RFC 8187 `filename*` (for example `caff%C3%A8.csv` → `caffè.csv`) takes precedence over the plain `filename`.
  - A blob with no header is returned unchanged (same reference).
  - A malformed header (`filename="`) leaves the blob untouched and does not throw.
  - A non-Blob (JSON) body is left alone even when the header is present.
- **`describe('saveDownload')`** covers two cases:
  - A `File` is passed to `downloadBlob(file, file.name)` exactly once.
  - A plain `Blob` throws `TypeError` and `downloadBlob` is never called.
- **`beforeEach`**: runs `vi.clearAllMocks()` so call counts do not carry over between tests.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` when building fake responses.
- Tests `onDownloadResponse` and `saveDownload` from `src/infrastructure/http/download.ts` (imported through the `@/` alias). `onDownloadResponse` is described as an axios success interceptor.
- Mocks `downloadBlob` from `@guebbit/js-toolkit`.

## Notes
- A malformed header is deliberately tolerated. The spec's own wording is "rather than failing a download that worked".
- `saveDownload` refuses unnamed blobs so that call sites never invent a filename and always use `file.name`.

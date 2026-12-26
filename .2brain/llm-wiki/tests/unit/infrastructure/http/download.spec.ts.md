---
source: tests/unit/infrastructure/http/download.spec.ts
source_sha256: be13b41929f554cb45aaf37752a6c81dd2fdcc27960ea0779304fbffd58e8dba
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:53:38.253472+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/download.ts`. They pin down the rule that the server names every file it sends: a blob response with a named `Content-Disposition` becomes a `File` with that name. Anything the server did not name stays a plain `Blob` and cannot be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit', …)`**: keeps the real module but replaces `downloadBlob` with a `vi.fn()`. jsdom can't save through a throwaway link, so the tests only check what `downloadBlob` receives.
- **`answered(data, disposition?)`**: helper that builds a fake `AxiosResponse` through `asStub`. It sets `data` and puts `content-disposition` in `headers` only when one is given.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **`describe('onDownloadResponse')`** covers:
  - A named blob becomes a `File` that keeps its name, bytes and MIME type.
  - An RFC 8187 `filename*` (e.g. `caffè.csv`) takes priority over the plain `filename` fallback.
  - A blob with no header is returned unchanged (same reference).
  - A malformed header (`filename="` with no closing quote) leaves the blob unchanged and does not throw.
  - A non-blob (JSON) body is untouched even when the header is present.
- **`describe('saveDownload')`** covers:
  - A `File` is passed to `downloadBlob(file, file.name)`, exactly once.
  - A plain `Blob` throws a `TypeError` and `downloadBlob` is never called.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` in the `answered` helper.
- Tests `onDownloadResponse` and `saveDownload` from `src/infrastructure/http/download.ts` (imported via the `@/` alias).
- Mocks `downloadBlob` from `@guebbit/js-toolkit`.

## Notes
- A malformed `Content-Disposition` header is deliberately tolerated, so a download that worked is not failed.
- `saveDownload` never invents a filename. An unnamed blob is rejected instead.

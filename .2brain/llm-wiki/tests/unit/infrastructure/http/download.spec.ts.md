---
source: tests/unit/infrastructure/http/download.spec.ts
source_sha256: be13b41929f554cb45aaf37752a6c81dd2fdcc27960ea0779304fbffd58e8dba
context_sha256: 159984057f9844fca37dbd6aaf7afaabc64d951a6c022b5635045f60decf94c8
generated_at: 2026-12-24T23:28:34.971112+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/download.ts`. They pin down the rule that a server-named download becomes a `File` carrying that name, while an unnamed blob stays a plain `Blob` that cannot be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `downloadBlob` with a `vi.fn()`. jsdom cannot save through a throwaway link, so the tests assert what `downloadBlob` receives.
- **`answered(data, disposition?)`**: helper that builds an `AxiosResponse` stub with `data` and an optional `content-disposition` header (`headers` is `{}` when no disposition is given).
- **`describe('onDownloadResponse')`**:
  - A named blob becomes a `File` with the same name, bytes and MIME type. The test uses `filename="invoice-2026-0042.pdf"` and the type `application/pdf`.
  - An RFC 8187 `filename*` (`UTF-8''caff%C3%A8.csv`) is used in preference to the plain `filename` fallback, and the name becomes `caffè.csv`.
  - A blob with no disposition is returned as the same `Blob` instance.
  - A malformed header (`attachment; filename="`) leaves the blob untouched instead of failing the download.
  - A non-Blob (JSON) body is returned as-is even when it carries the header.
- **`describe('saveDownload')`**:
  - A `File` is saved with `downloadBlob(file, file.name)`, called exactly once.
  - A plain `Blob` throws `TypeError` and `downloadBlob` is not called.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to build the typed `AxiosResponse` stub in `answered`.
- Tests `onDownloadResponse` and `saveDownload` from `src/infrastructure/http/download.ts`. It also depends on `downloadBlob` from `@guebbit/js-toolkit`, which it mocks.

## Notes
- `beforeEach` calls `vi.clearAllMocks()`, so call counts do not carry over between tests.
- `onDownloadResponse` is called synchronously. Only reading the resulting file's contents (`.text()`) is awaited.

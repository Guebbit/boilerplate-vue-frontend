---
source: tests/unit/infrastructure/http/download.spec.ts
generated_at: 2026-12-15T05:31:53.376036+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/download.ts`. They pin down the rule that the server names every file it sends: a blob response with a named `Content-Disposition` becomes a `File` with that name, and anything unnamed stays a plain `Blob` that cannot be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `downloadBlob` with a `vi.fn()`. jsdom can't save through a throwaway link, so the tests check what `downloadBlob` receives.
- **`answered(data, disposition?)`**: helper that builds an axios-style success response with `data` and a `content-disposition` header, using `asStub<AxiosResponse>`. With no disposition, `headers` is `{}`.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **`describe('onDownloadResponse')`**:
  - A named blob becomes a `File` with the same name, bytes and MIME type. The test uses `inline; filename="invoice-2026-0042.pdf"`.
  - An RFC 8187 `filename*` (`UTF-8''caff%C3%A8.csv`) wins over the plain `filename` fallback and decodes to `caffè.csv`.
  - A blob with no header is returned as the same instance.
  - A malformed header (`filename="` with no closing quote) leaves the blob untouched and doesn't throw.
  - A non-Blob body (JSON) that carries the header is returned as the same object.
- **`describe('saveDownload')`**:
  - A `File` is passed to `downloadBlob(file, file.name)`, called exactly once.
  - A plain `Blob` throws a `TypeError`, and `downloadBlob` is not called.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to build partial `AxiosResponse` objects.
- Tests `onDownloadResponse` and `saveDownload` from `src/infrastructure/http/download.ts`.
- Mocks `downloadBlob` from `@guebbit/js-toolkit`.

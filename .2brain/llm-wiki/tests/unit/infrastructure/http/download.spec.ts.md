---
source: tests/unit/infrastructure/http/download.spec.ts
generated_at: 2026-12-14T12:18:15.085970+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for the `download.ts` module under `infrastructure/http` (imported as `@/infrastructure/http/download.ts`). They pin down the contract that the server names every download. A blob response with a named `Content-Disposition` becomes a `File` with that name. Anything the server did not name stays a plain `Blob` and can't be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit')`**: keeps the real module but replaces `downloadBlob` with a `vi.fn()`. jsdom can't save through a throwaway link, so the tests only check what `downloadBlob` receives.
- **`answered(data, disposition?)`**: helper that builds an axios-style response stub (`data` plus a lowercase `content-disposition` header when one is given). It uses `asStub<AxiosResponse>`.
- **`describe('onDownloadResponse')`** covers the success-interceptor behavior:
  - A named blob becomes a `File` that keeps its name, bytes and MIME type. The test uses `inline; filename="invoice-2026-0042.pdf"`.
  - An RFC 8187 `filename*` (`UTF-8''caff%C3%A8.csv`) wins over the plain `filename` fallback, giving `caffè.csv`.
  - A blob with no header is returned as the same instance.
  - A malformed header (`filename="`) leaves the blob untouched instead of failing a download that worked.
  - A non-blob (JSON) body is returned unchanged, even if it carries the header.
- **`describe('saveDownload')`**:
  - A `File` is passed to `downloadBlob(file, file.name)`, exactly once.
  - A plain `Blob` throws a `TypeError`, and `downloadBlob` is not called.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to build the partial `AxiosResponse` objects.
- Also imports `onDownloadResponse` and `saveDownload` from the module under test (`@/infrastructure/http/download.ts`), and mocks `downloadBlob` from `@guebbit/js-toolkit`.

## Notes
- `beforeEach` calls `vi.clearAllMocks()` so call counts don't leak between tests.
- Unnamed and malformed cases assert identity (`toBe(blob)`), so the interceptor must return the original object, not a copy.

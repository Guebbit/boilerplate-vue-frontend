---
source: tests/unit/infrastructure/http/download.spec.ts
generated_at: 2026-12-14T09:03:12.020606+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/download.ts`. They pin down the rule that the server names every file it sends: a blob response with a usable `Content-Disposition` filename becomes a `File` of that name, anything unnamed stays a plain `Blob`, and plain Blobs cannot be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit', ...)`**: keeps the real module but replaces `downloadBlob` with `vi.fn()`. The reason given is that jsdom cannot perform the throwaway-link save, so the tests only check what `downloadBlob` is called with.
- **`answered(data, disposition?)`**: helper that builds an `AxiosResponse` stub (via `asStub`) with `data` and a lowercase `content-disposition` header, or empty headers when no disposition is given.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **`describe('onDownloadResponse')`** covers:
  - A named blob becomes a `File` with the right name, the original `type`, and the same bytes (`inline; filename="invoice-2026-0042.pdf"`).
  - An RFC 8187 `filename*=UTF-8''caff%C3%A8.csv` wins over the plain `filename`, giving `caffè.csv`.
  - A blob with no header is returned as the identical object.
  - A malformed header (`filename="`) leaves the blob untouched instead of failing the download.
  - A non-Blob (JSON) body is returned untouched even when the header is present.
- **`describe('saveDownload')`** covers:
  - A `File` is passed to `downloadBlob(file, file.name)` exactly once.
  - A plain `Blob` throws a `TypeError` and `downloadBlob` is never called.

## Relationships
- Imports `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` without building a full response.
- Tests `onDownloadResponse` and `saveDownload` from `src/infrastructure/http/download.ts` (imported as `@/infrastructure/http/download.ts`).
- Mocks `downloadBlob` from `@guebbit/js-toolkit`, the underlying save primitive.

## Notes
- The module doc comment says that `onDownloadResponse` acts as an axios success interceptor, and call sites should save `file.name` instead of inventing a name.
- Tests use `toBe` identity checks to assert that unnamed, malformed and JSON bodies are passed through unchanged.

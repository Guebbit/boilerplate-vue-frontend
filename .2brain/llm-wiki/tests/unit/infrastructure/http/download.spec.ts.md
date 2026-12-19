---
source: tests/unit/infrastructure/http/download.spec.ts
generated_at: 2026-12-19T06:37:11.049242+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/download.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/http/download.ts`. They pin down the contract that a server-named download becomes a `File` carrying that name, while anything the server did not name stays a plain `Blob` that cannot be saved.

## Key elements
- **`vi.mock('@guebbit/js-toolkit', ...)`**: keeps the real module but replaces `downloadBlob` with a `vi.fn()`. jsdom cannot save through a throwaway link, so the tests only check what `downloadBlob` receives.
- **`answered(data, disposition?)`**: helper that builds a stubbed `AxiosResponse` with the given `data`. It adds a `content-disposition` header only when one is passed.
- **`beforeEach`**: calls `vi.clearAllMocks()`.
- **`describe('onDownloadResponse')`**:
  - A named blob becomes a `File` with that name, and it keeps its bytes and MIME type.
  - An RFC 8187 `filename*` (UTF-8 percent-encoded, e.g. `caffè.csv`) wins over the plain `filename`.
  - A blob with no header is returned unchanged (same reference).
  - A malformed header (`filename="` with no closing quote) leaves the blob untouched and does not throw.
  - A non-Blob (JSON) body is not touched, even if it carries the header.
- **`describe('saveDownload')`**:
  - A `File` is passed to `downloadBlob(file, file.name)` exactly once.
  - A plain `Blob` throws a `TypeError`, and `downloadBlob` is not called.

## Relationships
- Uses `asStub` from `tests/support/stub.ts` to cast partial objects to `AxiosResponse` in the `answered` helper.
- Tests `onDownloadResponse` and `saveDownload`, imported through the `@/infrastructure/http/download.ts` alias.
- Mocks `downloadBlob` from `@guebbit/js-toolkit`.

## Notes
- `onDownloadResponse` is exercised as an axios success interceptor: it takes a response and returns one with `data` possibly replaced.
- The header is read from the lowercase key `content-disposition` in these tests.

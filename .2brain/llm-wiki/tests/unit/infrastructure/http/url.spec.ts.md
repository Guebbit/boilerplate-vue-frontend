---
source: tests/unit/infrastructure/http/url.spec.ts
source_sha256: b5194df1881020605c49376d5a7df524b5a6411685638cb95197a4e53daaf3fd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:06:20.476678+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/url.spec.ts

## Purpose
Vitest unit tests for `toPathname` from `@/infrastructure/http/url` (`src/infrastructure/http/url.ts`). The function normalises a request URL into a pathname. Two consumers match against it with exact-shape comparisons: the response-schema table's anchored route patterns and the session credential's excluded-paths set. A normalisation mistake would cause a route to be silently skipped.

## Key elements
- `describe('toPathname')` — the single suite. Its cases cover:
  - `undefined` returns `/`. The health endpoint is `GET /`, so undefined must land there.
  - A relative path such as `/products` passes through unchanged.
  - An absolute URL has its pathname extracted. Both `https://` and `http://` (with a port) are tested.
  - The query string is dropped from relative and absolute URLs. `/products?page=1` must resolve to the same schema as `/products`, otherwise paginated requests go unvalidated.
  - A path without a leading slash gets one (`products` → `/products`). The table's patterns are anchored with `^\/`, so an unslashed path would match nothing.

## Relationships
- Imports only `toPathname` from `@/infrastructure/http/url` and exercises it directly. No graph neighbors are listed.
- The header comment names the response-schema table and the session credential's excluded-paths set as the consumers whose matching depends on this behavior. Neither is imported or exercised here.

## Notes
- The tests are pure input/output assertions with no mocks or setup.
- Only the cases listed above are covered. The file does not test fragments, trailing slashes, or malformed URLs.

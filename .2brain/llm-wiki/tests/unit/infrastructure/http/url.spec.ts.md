---
source: tests/unit/infrastructure/http/url.spec.ts
source_sha256: b5194df1881020605c49376d5a7df524b5a6411685638cb95197a4e53daaf3fd
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:21:36.772474+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/url.spec.ts

## Purpose
Unit tests for `toPathname` from `src/infrastructure/http/url.ts`. That function normalises a request URL to a pathname. Two consumers compare the result by exact shape: the response-schema table's anchored route patterns, and the session credential's excluded-paths set. A normalisation mistake would make a route be silently skipped, so these tests pin the behaviour down.

## Key elements
- `describe('toPathname')`: the only suite. Its cases cover these inputs:
  - `undefined` returns `'/'`. The health endpoint is `GET /`, so undefined must land there.
  - A relative path such as `/products` passes through unchanged.
  - An absolute `https://` URL yields its pathname (`/products/42`).
  - An absolute `http://` URL with a port yields its pathname (`/cart/summary`).
  - The query string is dropped from relative URLs (`/products?page=1&pageSize=20` becomes `/products`). This keeps paginated requests matching the same schema as the bare path.
  - The query string is dropped from absolute URLs.
  - A path with no leading slash gets one (`products` becomes `/products`). The route patterns are anchored with `^\/`, so a path without the slash would match nothing.

## Relationships
- Imports `toPathname` from `@/infrastructure/http/url`. That is the only module under test.
- The file's header comment names two consumers of `toPathname`, the response-schema route table and the session credential's excluded-paths set. The spec does not test them.

## Notes
- Each case's inline comment explains why the normalisation matters downstream. Keep those comments if you add cases.
- The cases only cover the inputs listed above. Fragments, trailing slashes and malformed URLs are not tested.

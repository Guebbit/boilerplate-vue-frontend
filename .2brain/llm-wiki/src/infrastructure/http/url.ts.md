---
source: src/infrastructure/http/url.ts
source_sha256: e9283c3f17eb26996e5df63aa98315234cb77d3a85cc09c7af80214b2b136525
context_sha256: b2ecbf460207fb330a406648a0ae262e73d73cb5db5155ea02609a62b80618d7
generated_at: 2026-12-14T09:59:07.652953+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/url.ts

## Purpose
Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on: scheme/host and query string are stripped, and a leading slash is guaranteed. It is a leaf module shared by consumers so they cannot recognise different sets of URLs.

## Key elements
- `toPathname(url: string | undefined): string`: the only export.
  - Returns `/` when `url` is `undefined` or empty.
  - Parses URLs starting with `http://` or `https://` with `new URL(...)` and takes the `pathname`. Any other URL is used as-is.
  - Drops everything from the first `?` onward.
  - Prepends `/` if the result lacks one.

## Relationships
- `response-schema-map.ts`: according to the module doc, it reads `toPathname` to match route patterns.
- The session credential's `onUnauthorized` handler: according to the module doc, it reads `toPathname` for its exclusion set. This handler is not among the listed neighbors.
- `etag.ts` and `interceptors.ts` are graph neighbors, but this file's content shows no direct interaction with them.

## Notes
- Only `http://` and `https://` prefixes count as absolute. Other schemes and protocol-relative URLs (`//host/path`) are treated as relative and only get a leading `/`.
- Only the query string is stripped. A `#fragment` in a relative URL is kept. For absolute URLs, `new URL().pathname` already excludes the fragment.
- `new URL()` throws on a malformed absolute URL, and nothing catches the error.
- Absolute-URL pathnames come back percent-encoded as `URL` normalizes them. Relative URLs are not normalized.

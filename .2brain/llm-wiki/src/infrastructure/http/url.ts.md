---
source: src/infrastructure/http/url.ts
source_sha256: e9283c3f17eb26996e5df63aa98315234cb77d3a85cc09c7af80214b2b136525
context_sha256: b2ecbf460207fb330a406648a0ae262e73d73cb5db5155ea02609a62b80618d7
generated_at: 2026-12-14T08:11:09.460930+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/url.ts

## Purpose
Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on. It strips scheme/host and query string and guarantees a leading slash. It is a leaf module, so every consumer shares one definition of "the path" and cannot recognise different sets of URLs.

## Key elements
- `toPathname(url: string | undefined): string`: the only export.
  - Returns `/` when `url` is falsy (`undefined` or empty string).
  - Parses URLs starting with `http://` or `https://` with `new URL(...)` and takes their `pathname`. Other URLs are used as-is.
  - Drops everything from the first `?` onward.
  - Prepends `/` if the result lacks a leading slash.

## Relationships
- `response-schema-map.ts`: according to the module doc, it reads `toPathname` to match route patterns.
- The session credential's `onUnauthorized` handler reads it for its exclusion set, per the same doc. The doc doesn't name the file that handler lives in.
- `etag.ts` and `interceptors.ts` are graph neighbors, but this file shows no direct interaction with them.

## Notes
- Only the `http://` and `https://` prefixes are treated as absolute. A protocol-relative URL (`//host/path`) is not parsed as a URL and would be treated as a path.
- The query split runs after the pathname is extracted. For absolute URLs the `URL` parser has already removed the query, and for relative URLs the split removes it.
- Fragments (`#...`) are not stripped from relative URLs.
- `new URL` throws on a malformed absolute URL, and nothing here catches it.

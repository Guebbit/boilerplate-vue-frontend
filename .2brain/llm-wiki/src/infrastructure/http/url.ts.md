---
source: src/infrastructure/http/url.ts
source_sha256: 1cf6b567ecfc3dee9a17c0863294c9795b887ff064d9d09febfaf436f9f29f72
context_sha256: 1092e458803be34a61b500490877c50aa8d6a779ecce458009839925e3f758a0
generated_at: 2026-12-29T05:08:00.780937+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/url.ts

## Purpose
Defines the single rule for converting an Axios request URL into the pathname the HTTP layer matches on. It strips the scheme/host and query string and guarantees a leading slash. Consumers share this one rule so they can't recognise different sets of URLs.

## Key elements
- `toPathname(url: string | undefined): string` is the file's only export.
  - A missing or empty URL returns `/`.
  - URLs starting with `http://` or `https://` are parsed with `new URL(...)` and only the `pathname` is kept. Anything else is used as-is.
  - Everything from the first `?` onward is dropped.
  - A leading `/` is added if it's missing.

## Relationships
- The module doc comment names two consumers: `response-schema-lookup.ts`, which uses it for route patterns, and the session credential's `onUnauthorized`, which uses it for the exclusion set. The comment gives this sharing as the reason the file exists, so both match against the same normalised pathnames.
- `etag.ts` and `interceptors.ts` are graph neighbors, but this file's content shows no direct interaction with them.
- It is a leaf. It has no imports.

## Notes
- Only the literal prefixes `http://` and `https://` count as absolute. Other forms, such as protocol-relative `//host/path`, are treated as relative paths.
- Fragments (`#...`) are not stripped from relative URLs. Only `?` is handled.
- Absolute URLs are parsed with `new URL`, so a malformed one will throw. Relative URLs never throw.

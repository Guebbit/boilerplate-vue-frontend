---
source: src/infrastructure/http/url.ts
source_sha256: 1cf6b567ecfc3dee9a17c0863294c9795b887ff064d9d09febfaf436f9f29f72
context_sha256: 1092e458803be34a61b500490877c50aa8d6a779ecce458009839925e3f758a0
generated_at: 2026-12-29T05:52:32.615349+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/http/url.ts

## Purpose
Defines the single rule for turning an Axios request URL into the pathname the HTTP layer matches on. It strips the scheme/host and query string and guarantees a leading slash. It's a leaf module, so every consumer normalises URLs the same way and none can recognise a different set of URLs than another.

## Key elements
- `toPathname(url: string | undefined): string`: the only export.
  - Returns `/` when `url` is `undefined` or empty.
  - A URL starting with `http://` or `https://` is parsed with `new URL(...)` and only its `pathname` is kept. Any other URL is used as-is.
  - Drops everything from the first `?` onward.
  - Prepends `/` if the result doesn't start with one.

## Relationships
- `response-schema-lookup.ts`: per the module doc, it reads `toPathname` to match request URLs against route patterns.
- The session credential's `onUnauthorized` handler: per the module doc, it reads `toPathname` to check URLs against its exclusion set. This handler is not in the listed neighbors.
- `etag.ts` and `interceptors.ts` are graph neighbors, but this file doesn't reference them. Nothing in its content shows how they interact with it.

## Notes
- Only `http://` and `https://` prefixes are treated as absolute. Other forms, such as protocol-relative `//host/path`, are handled as relative paths.
- Hash fragments are not stripped. A `#...` suffix on a relative URL stays in the result.
- For absolute URLs, `new URL(...).pathname` can throw on malformed input. The function has no error handling.
- For absolute URLs, `new URL(...).pathname` is already `/`-prefixed and excludes the query, so the later `?` split and slash check change nothing for them.

---
source: src/infrastructure/utils/same-origin-path.ts
source_sha256: 15ab926f61a0fee435fa45757236b94ab5b40bd3556c25342c8802114df16577
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:14:50.250313+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/same-origin-path.ts

## Purpose
Provides a single validation helper that a sign-in screen runs before following a `?continue=` redirect target. It confirms the value is a relative path on the current site, which blocks open-redirect and phishing tricks. It sits in shared utils so every sign-in module applies the same rule.

## Key elements
- `isSameOriginPath(value: unknown): value is string`: a type guard. It returns `true` only for a single string whose path resolves to itself on this origin.
  - It rejects non-strings. This covers `route.query.continue` arriving as `string[]` when the param is repeated.
  - It rejects strings that don't start with `/`.
  - It rejects values `URL.canParse` can't parse against the placeholder origin.
  - It resolves the value with `new URL` against the placeholder origin and requires two things: the resolved origin is unchanged, and the resolved `pathname` equals the input's path. The input path is everything before the first `?` or `#`.
- `SAME_ORIGIN_PLACEHOLDER` (`http://same-origin.invalid`): a private constant used as a stand-in base origin. A path that resolves to a different origin has left the site.

## Relationships
No graph neighbors. The file has no imports and relies only on the global `URL` API. The module doc says sign-in modules share it, but no specific consumers appear in the provided graph.

## Notes
- It guards against three attack shapes:
  - repeated query params that produce an array;
  - protocol-relative URLs such as `//evil.example` and `/\evil.example`;
  - dot-segment tricks such as `/..//evil.example`, which resolves to `//evil.example`.
- The check uses WHATWG URL parsing, which matches browser behavior (backslash treated as slash, tabs and newlines stripped, dot segments removed). A plain prefix check can't see these effects.
- The query and hash are not validated, because they don't change where the browser lands. Only the path decides.
- Requires `URL.canParse`, which needs a runtime that supports it.

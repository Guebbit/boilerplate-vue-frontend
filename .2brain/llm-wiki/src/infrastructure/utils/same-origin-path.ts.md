---
source: src/infrastructure/utils/same-origin-path.ts
source_sha256: 15ab926f61a0fee435fa45757236b94ab5b40bd3556c25342c8802114df16577
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T10:02:59.579703+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/same-origin-path.ts

## Purpose
Provides a single validator, `isSameOriginPath`, that sign-in screens run before following a `?continue=` redirect target. It guards against open-redirect and malformed-location attacks. It lives in a shared utils file so every sign-in module applies the same rule.

## Key elements
- `isSameOriginPath(value: unknown): value is string` is a type guard. It returns `true` only for a single string that is a same-origin relative path.
  - Rejects non-strings, which covers the `string[]` that `route.query.continue` becomes when the param is repeated.
  - Rejects strings that don't start with `/`.
  - Rejects values `URL.canParse` can't parse against the placeholder origin.
  - Resolves the value with `new URL(value, placeholder)`. It returns `true` only if the resolved origin is still the placeholder and the resolved `pathname` equals the input's path (everything before the first `?` or `#`).
- `SAME_ORIGIN_PLACEHOLDER` (`http://same-origin.invalid`) is a module-private stand-in origin. Any value that resolves to a different origin has left the site.

## Relationships
No graph neighbors. The file has no imports and no recorded dependents. Its doc comment says it is meant to be shared by sign-in modules.

## Notes
- Attack shapes it blocks, per the comments:
  - Protocol-relative URLs: `//evil.example` and `/\evil.example`.
  - Dot-segment tricks: `/..//evil.example`, which resolves to `//evil.example`.
  - Repeated `continue` params, which would otherwise reach `router.push` as an array via an unguarded `as string` cast.
- Checking the resolved result (WHATWG URL parsing, as a browser does it) catches cases a plain prefix check misses: backslash-as-slash, stripped tabs and newlines, and dot-segment removal.
- The query and hash are deliberately not validated, because they never change where the browser lands. Only the path must survive resolution unchanged.
- It relies on the global `URL.canParse`, so the runtime must support it.

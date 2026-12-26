---
source: tests/unit/infrastructure/utils/same-origin-path.spec.ts
source_sha256: 7fe4e8d499696db33dec6f15cf857f158c23b1bc31839fcfc76cae30072076ea
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:57:05.923618+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/same-origin-path.spec.ts

## Purpose
Unit tests for `isSameOriginPath`, the check applied to a `?continue=` query value to decide whether a sign-in screen may redirect to it. The tests list the path shapes that must be accepted and the shapes an attacker could use to build an open-redirect (phishing) link, which must be refused.

## Key elements
- **`describe('isSameOriginPath')`**: the only suite. It imports `isSameOriginPath` from the `same-origin-path` utility module (aliased as `@/infrastructure/utils/same-origin-path.ts`) and uses Vitest's `describe`, `it` and `expect`.
- **Accepted cases (`it.each`)**: each must return `true`.
  - Plain paths: `/en/notes` and `/`.
  - Paths with query or fragment: `/en/notes?page=2#top`, `/products?category=x#top`, `/products#top`.
  - A query containing an apostrophe: `/products?q=o'neil`.
  - A `//` that appears only inside the query: `/en/notes?next=//x`.
- **Refused cases (`it.each`)**: each must return `false`.
  - Wrong input types or shapes: a repeated param (an array), a missing value (`undefined`), an absolute URL (`https://evil.example/phish`), and a path with no leading slash.
  - Protocol-relative URL: `//evil.example`.
  - Backslashes a browser treats as slashes: `/\evil.example`.
  - Dot segments that resolve to a protocol-relative URL: `/..//evil.example`, `/a/../..//evil.example`, and the percent-encoded `/%2e%2e//evil.example`.
  - A backslash after a dot segment: `/.\/evil.example`.
  - Characters a browser strips: a tab (`/\t/evil.example`) and a newline (`/\n/evil.example`).
  - Dot segments that only change the path: `/a/../b`.

## Relationships
The module under test is the only dependency; the file has no neighbors in the dependency graph. No other files are involved.

## Notes
- The function takes an untyped value: the tests pass `undefined` and an array, so it must handle non-string input (such as a query-parser result) and return `false`.
- The `/a/../b` case is refused even though it stays on the same origin. The tests do not say why. A plausible reading is that the check rejects any dot-segment path that normalization would change, but the test file does not confirm this.
- The `/en/notes?next=//x` case guards against over-rejection: a `//` in the query string is fine.

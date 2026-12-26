---
source: tests/unit/infrastructure/utils/same-origin-path.spec.ts
source_sha256: 7fe4e8d499696db33dec6f15cf857f158c23b1bc31839fcfc76cae30072076ea
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:31:33.372245+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/same-origin-path.spec.ts

## Purpose
Unit tests for `isSameOriginPath`, the check applied to a `?continue=` query value to decide whether a sign-in screen may redirect to it. The tests list the paths that are accepted and the crafted inputs a phishing link might use to send users off-site.

## Key elements
- `describe('isSameOriginPath')` is the only suite. It has two table-driven `it.each` blocks.
- **Accepted paths** (must return `true`):
  - `/en/notes`
  - `/en/notes?page=2#top`
  - `/`
  - `/products?category=x#top`
  - `/products?q=o'neil`
  - `/products#top`
  - `/en/notes?next=//x`, where `//` appears only inside the query string
- **Refused values** (must return `false`):
  - A repeated param, which arrives as an array.
  - A protocol-relative URL (`//evil.example`).
  - A backslash that a browser reads as a slash (`/\evil.example`).
  - An absolute `https://` URL.
  - `undefined`.
  - A path with no leading slash.
  - Dot segments that resolve to a protocol-relative URL (`/..//evil.example`, `/a/../..//evil.example`) and the percent-encoded form (`/%2e%2e//evil.example`).
  - A backslash after a dot segment (`/.\/evil.example`).
  - A tab or newline inside the path, which a browser strips (`/\t/evil.example`, `/\n/evil.example`).
  - Dot segments that only change the path (`/a/../b`).

## Relationships
This file has no graph neighbors. It tests `isSameOriginPath`, imported from `@/infrastructure/utils/same-origin-path.ts`, and otherwise depends only on `vitest`.

## Notes
- The function takes an unknown-typed value. The tests pass arrays and `undefined` as well as strings.
- `/a/../b` is refused even though it stays on the same origin. Any path whose dot segments change it is rejected, not just the ones that escape the origin.
- `String.raw` is used for the backslash cases so the backslash reaches the function literally.

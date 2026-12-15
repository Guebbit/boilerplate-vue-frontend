---
source: tests/unit/infrastructure/utils/same-origin-path.spec.ts
generated_at: 2026-12-15T05:36:09.102691+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/same-origin-path.spec.ts

## Purpose
Unit tests for `isSameOriginPath`, the check applied to a `?continue=` value to decide whether a sign-in screen may redirect to it. The tests cover legitimate in-app paths and the crafted values an attacker might use in a phishing link (open-redirect attempts).

## Key elements
- **`describe('isSameOriginPath')`** is the only suite. It has two parameterized `it.each` tables.
- **Accepted paths** (return `true`):
  - `/en/notes`
  - `/en/notes?page=2#top`
  - `/`
  - `/products?category=x#top`
  - `/products?q=o'neil`
  - `/products#top`
  - `/en/notes?next=//x`, where `//` appears only in the query string.
- **Refused values** (return `false`):
  - A repeated param, which arrives as an array.
  - A protocol-relative URL (`//evil.example`).
  - A backslash that a browser reads as a slash.
  - An absolute `https://` URL.
  - `undefined`.
  - A path with no leading slash.
  - Dot-segment tricks that resolve to `//evil.example`: `/..//evil.example`, `/.\/evil.example`, `/a/../..//evil.example` and the percent-encoded `/%2e%2e//evil.example`.
  - A tab or newline between slashes, which a browser strips (`/\t/evil.example`, `/\n/evil.example`).
  - `/a/../b`, where the dot segments only change the path.

## Relationships
The graph lists no neighbors for this file. It imports `isSameOriginPath` from `@/infrastructure/utils/same-origin-path.ts`, the only unit under test, and uses `vitest` for `describe`, `it` and `expect`.

## Notes
- The input type is wider than a string. Tests pass `undefined` and a string array, so the function takes untyped query-param values.
- `/a/../b` is refused even though it is a harmless same-origin path. The test shows that any path containing dot segments is rejected, not only the ones that escape the origin. The test doesn't say whether the function normalizes the path or rejects the dot segments outright.
- The backslash cases use `String.raw` so the backslash stays literal in the test source.

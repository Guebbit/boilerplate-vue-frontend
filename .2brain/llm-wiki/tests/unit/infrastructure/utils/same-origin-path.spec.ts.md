---
source: tests/unit/infrastructure/utils/same-origin-path.spec.ts
generated_at: 2026-12-14T12:25:31.128585+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/same-origin-path.spec.ts

## Purpose
Unit tests for `isSameOriginPath`, the check applied to a `?continue=` value to decide whether a sign-in screen may redirect to it. The tests list the path shapes that are accepted and the shapes an attacker could use to build an open-redirect or phishing link, which must be refused.

## Key elements
- **`describe('isSameOriginPath')`** holds two table-driven (`it.each`) suites. Both use Vitest.
- **Accepted paths** (must return `true`):
  - Plain paths: `/en/notes`, `/`.
  - Paths with a query string or fragment: `/en/notes?page=2#top`, `/products?category=x#top`, `/products#top`.
  - A query containing an apostrophe: `/products?q=o'neil`.
  - A `//` that appears only inside the query: `/en/notes?next=//x`.
- **Refused inputs** (must return `false`):
  - Non-string or malformed values: a repeated param (an array) and a missing value (`undefined`).
  - Paths that leave the origin: protocol-relative `//evil.example`, absolute `https://evil.example/phish`, and a path with no leading slash.
  - Backslashes a browser reads as slashes: `/\evil.example`, `/.\/evil.example`.
  - Dot segments that resolve to a protocol-relative URL: `/..//evil.example`, `/a/../..//evil.example`, and the percent-encoded `/%2e%2e//evil.example`.
  - Characters a browser strips: a tab or a newline between slashes (`/\t/evil.example`, `/\n/evil.example`).
  - Dot segments that only change the path: `/a/../b`.

## Relationships
- The dependency graph lists no neighbors for this file. It imports `isSameOriginPath` from `@/infrastructure/utils/same-origin-path.ts`, the only unit under test.

## Notes
- The `/a/../b` case is refused even though it stays on the same origin. Any path containing dot segments appears to be rejected, not only those that would escape to another host. The test shows the result and not the rule behind it.
- The refusal cases are named after the browser behavior they model (backslash-as-slash, stripped tab/newline, percent-encoded dots). Add new attack shapes to that table with a descriptive name.

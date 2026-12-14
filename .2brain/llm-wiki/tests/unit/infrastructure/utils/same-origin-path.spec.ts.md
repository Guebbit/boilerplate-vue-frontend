---
source: tests/unit/infrastructure/utils/same-origin-path.spec.ts
generated_at: 2026-12-14T09:10:07.572088+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/same-origin-path.spec.ts

## Purpose
Unit tests for `isSameOriginPath`, the validator behind the `?continue=` query parameter on sign-in screens. It documents which values a sign-in flow may redirect to and which shapes an attacker could use to craft an open-redirect or phishing link.

## Key elements
- `describe('isSameOriginPath')`: the single suite, using Vitest's `it.each` in two tables.
- **Accepted paths** (expect `true`): root-relative paths such as `/en/notes`, `/`, and `/products#top`. Also paths with queries or fragments, including `/en/notes?page=2#top`, `/products?q=o'neil`, and `/en/notes?next=//x`. A `//` inside the query string is allowed.
- **Refused values** (expect `false`), each with a descriptive name:
  - Non-string or non-path input: a repeated param (an array), a missing value (`undefined`), a path with no leading slash, and an absolute URL.
  - Protocol-relative URLs (`//evil.example`).
  - A backslash a browser reads as a slash (`/\evil.example`).
  - Dot segments that resolve to a protocol-relative URL: `/..//evil.example`, `/.\/evil.example`, `/a/../..//evil.example`, and the percent-encoded `/%2e%2e//evil.example`.
  - A tab or newline that a browser strips (`/\t/evil.example`, `/\n/evil.example`).
  - `/a/../b`, dot segments that only change the path, which are also refused.

## Relationships
This file has no graph neighbors. It tests `isSameOriginPath`, which it imports from the module `same-origin-path.ts` under `@/infrastructure/utils/`.

## Notes
- The inputs are typed loosely (arrays and `undefined` are passed in). The function therefore takes unvalidated query-param values.
- `/a/../b` is refused even though it stays same-origin. The suite therefore expects dot-segment paths to be rejected outright, not normalized and allowed.
- Backslash cases use `String.raw` so the backslash is literal.

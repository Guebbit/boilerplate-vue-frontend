---
source: tests/unit/infrastructure/utils/same-origin-path.spec.ts
generated_at: 2026-12-19T04:43:41.243744+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/utils/same-origin-path.spec.ts

## Purpose
Unit tests for `isSameOriginPath`, the check applied to a `?continue=` value to decide whether a sign-in screen may redirect to it. The file lists valid in-site paths and the crafted values an attacker might use in a phishing link, such as open-redirect payloads.

## Key elements
- **`describe('isSameOriginPath')`** has two table-driven (`it.each`) blocks.
- **Accepted paths** (must return `true`):
  - `/en/notes`
  - `/en/notes?page=2#top`
  - `/`
  - `/products?category=x#top`
  - `/products?q=o'neil`
  - `/products#top`
  - `/en/notes?next=//x`, where the `//` sits in the query string and not in the path.
- **Refused values** (must return `false`), each with a descriptive label:
  - a repeated param, passed as an array
  - a protocol-relative URL (`//evil.example`)
  - a backslash that a browser reads as a slash
  - an absolute `https://` URL
  - `undefined`
  - a path with no leading slash
  - dot-segment tricks that resolve to `//evil.example`: `/..//evil.example`, `/.\/evil.example`, `/a/../..//evil.example`, and the percent-encoded `/%2e%2e//evil.example`
  - paths containing a tab or newline, which browsers strip
  - `/a/../b`, a dot-segment path that only changes the path. It is refused too, so any dot-segment path is rejected, not only those that resolve to another host.

## Relationships
The file has no graph neighbors. It imports `isSameOriginPath` from the module `same-origin-path.ts` under `@/infrastructure/utils/`, which is the only code under test. Its only other import is `vitest`.

## Notes
- The function takes an unknown-typed input. Arrays and `undefined` appear in the refusal cases, which suggests it is meant to receive raw query-parameter values.
- The refusal cases cover how browsers normalize URLs: they strip tabs and newlines, treat `\` as `/`, and collapse dot segments. A string check for a leading `//` alone would miss these.
- A `//` in the query string is accepted (`/en/notes?next=//x`), so only the path portion matters.

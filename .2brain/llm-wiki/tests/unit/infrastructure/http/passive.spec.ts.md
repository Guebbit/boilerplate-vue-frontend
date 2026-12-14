---
source: tests/unit/infrastructure/http/passive.spec.ts
generated_at: 2026-12-14T09:05:21.456629+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/passive.spec.ts

## Purpose
Unit tests for `asPassive`, the helper that merges a `Session-Passive: true` header into an HTTP request config. Self-initiated reads (refresh, abilities, notifications sync) use it so the server does not count them as user activity.

## Key elements
- `describe('asPassive')`: the single test suite, using Vitest.
- Test "adds the header to an empty config": calling `asPassive()` with no argument returns `{ headers: { 'Session-Passive': 'true' } }`.
- Test "keeps what the caller already set, headers included": given `{ timeout: 5, headers: { 'X-Other': '1' } }`, the result keeps `timeout` and `X-Other` and adds `Session-Passive: 'true'`.

## Relationships
- Has no graph neighbors; it is a standalone spec.
- Imports `asPassive` from `@/infrastructure/http/passive.ts`, the module under test (not a graph neighbor).

## Notes
- The header value is the string `'true'`, not a boolean.
- The tests cover only the empty-config case and the merge case. They don't test overriding an existing `Session-Passive` header or mutation of the input.

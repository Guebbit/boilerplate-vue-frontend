---
source: tests/unit/infrastructure/http/passive.spec.ts
source_sha256: ea55881159f362be566d238212396153e82656c994b763f98a29e2350e782e65
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T04:41:40.805834+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/passive.spec.ts

## Purpose
Unit tests for `asPassive`, the helper that merges a `Session-Passive: true` header into a request config. Every self-made read (refresh, abilities, notifications sync) goes through it, so the server does not count the request as the person acting.

## Key elements
- `describe('asPassive')`: the only test suite in the file.
- Test "adds the header to an empty config": `asPassive()` with no argument returns `{ headers: { 'Session-Passive': 'true' } }`.
- Test "keeps what the caller already set, headers included": given `{ timeout: 5, headers: { 'X-Other': '1' } }`, the result keeps `timeout` and `X-Other` and adds `Session-Passive: 'true'`.

## Relationships
- It has no graph neighbors; it is a standalone spec file.
- It imports the module under test (`asPassive`) and the `describe`, `expect` and `it` helpers from `vitest`. Neither is a tracked neighbor in the dependency graph.

## Notes
- The header value is the string `'true'`, not a boolean.
- The tests show that `asPassive`'s argument is optional and that it merges instead of replacing existing config and headers.

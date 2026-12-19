---
source: tests/unit/infrastructure/http/passive.spec.ts
source_sha256: ea55881159f362be566d238212396153e82656c994b763f98a29e2350e782e65
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:38:24.148495+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/passive.spec.ts

## Purpose
Unit tests for `asPassive`, the helper that merges a "passive" marker header into request configs. Every self-made read (refresh, abilities, notifications sync) goes through it, so the server does not count the request as the person acting.

## Key elements
- `describe('asPassive')`: the single test suite.
- Test "adds the header to an empty config": `asPassive()` with no argument returns `{ headers: { 'Session-Passive': 'true' } }`.
- Test "keeps what the caller already set, headers included": given `{ timeout: 5, headers: { 'X-Other': '1' } }`, the result keeps `timeout` and `X-Other` and adds `'Session-Passive': 'true'`.

## Relationships
- This file has no graph neighbors. It only imports `asPassive` from the module it tests and `describe`, `expect` and `it` from `vitest`.

## Notes
- The header is `Session-Passive` and its value is the string `'true'`.
- Merging preserves existing config fields and existing headers. The tests don't cover a caller-supplied `Session-Passive` header, so what happens in that case is unspecified here.

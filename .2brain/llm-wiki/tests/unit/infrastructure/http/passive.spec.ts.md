---
source: tests/unit/infrastructure/http/passive.spec.ts
generated_at: 2026-12-14T12:20:35.630272+00:00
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
- No graph neighbors. The file only imports the module under test (`asPassive` from `@/infrastructure/http/passive.ts`) and `describe`, `expect` and `it` from `vitest`.

## Notes
- The header is `Session-Passive` and its value is the string `'true'`, not a boolean.
- Merging preserves the caller's other config fields and existing headers. The tests don't cover what happens if the caller already set `Session-Passive`.

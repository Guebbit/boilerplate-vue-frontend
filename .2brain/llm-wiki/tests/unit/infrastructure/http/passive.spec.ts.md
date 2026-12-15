---
source: tests/unit/infrastructure/http/passive.spec.ts
generated_at: 2026-12-15T05:33:17.322565+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/passive.spec.ts

## Purpose
Unit tests for `asPassive`, the helper that merges a passive-session header into request configs. Every self-made read (refresh, abilities, notifications sync) goes through it so the server does not count the request as the person acting.

## Key elements
- `describe('asPassive')`: the only suite, with two cases.
- **Empty config case**: `asPassive()` with no argument returns `{ headers: { 'Session-Passive': 'true' } }`.
- **Merge case**: given `{ timeout: 5, headers: { 'X-Other': '1' } }`, the result keeps `timeout` and the existing `X-Other` header and adds `'Session-Passive': 'true'`.

## Relationships
- This file has no graph neighbors. It imports `asPassive` from `@/infrastructure/http/passive.ts` (the module under test) and `describe`, `expect` and `it` from `vitest`, but neither is tracked as a dependency-graph link.

## Notes
- The header value is the string `'true'`, not a boolean.
- The tests only cover the empty config and a config with other options plus headers. They don't cover what happens if the caller already set `Session-Passive`.

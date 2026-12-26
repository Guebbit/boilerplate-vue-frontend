---
source: tests/unit/infrastructure/safe-storage.spec.ts
source_sha256: c1694de93abc4ed58fc02eadd299fd9399063f76bd24e4e80c5c7b25a9f90cf8
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:30:20.607757+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/safe-storage.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/safe-storage.ts`. They check that JSON can be round-tripped through Web Storage (`localStorage` or `sessionStorage`). They also check that damaged text and blocked storage give "nothing saved" (`undefined`) and never throw.

## Key elements
- **`beforeEach`**: clears both `localStorage` and `sessionStorage` so tests stay isolated.
- **Round-trip test**: `writeJson('session', 'k', {a:1})` reads back through `readJson('session', 'k')`. The same key read from the `'local'` area returns `undefined`, so each area is separate.
- **Removal test**: calling `writeJson('local', 'k')` with no value (`undefined`) removes the key. `localStorage.getItem('k')` then returns an empty result (asserted with `toBeNull()`).
- **Damaged text test**: invalid JSON (`'{nope'`) in storage makes `readJson` return `undefined`. `parseJsonSafe('{nope')` also returns `undefined`.
- **Blocked storage test**: `Storage.prototype.getItem` and `setItem` are mocked to throw. `readJson` returns `undefined`, and `writeJson` does not throw.
- **Prefix removal test**: `removeByPrefix('session', 'draft:')` deletes `draft:1` and leaves `other` in place.

## Relationships
It has no graph neighbors. It imports `parseJsonSafe`, `readJson`, `removeByPrefix` and `writeJson` (through the `@/infrastructure/utils/safe-storage.ts` alias) and tests only those four.

## Notes
- The storage area is chosen with the string `'local'` or `'session'`.
- The blocked-storage test uses `vi.spyOn` on `Storage.prototype` and has no `vi.restoreAllMocks()` call in this file. Whether the spies are restored depends on the Vitest config (for example `restoreMocks`), which isn't visible here.

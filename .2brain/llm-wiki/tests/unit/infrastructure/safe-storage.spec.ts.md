---
source: tests/unit/infrastructure/safe-storage.spec.ts
generated_at: 2026-12-14T09:07:42.853720+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/safe-storage.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/safe-storage.ts`. They check that JSON round-trips through Web Storage (`localStorage` / `sessionStorage`) work. They also check that damaged text and blocked storage give "nothing saved" (`undefined`) and never throw.

## Key elements
- `beforeEach`: clears both `localStorage` and `sessionStorage` so tests are isolated.
- **Round trip**: `writeJson('session', 'k', {a: 1})` reads back via `readJson('session', 'k')`. The `'local'` area stays `undefined`, so each area is independent.
- **Undefined removes**: `writeJson('local', 'k')` with no value deletes the key (`getItem` returns `null`).
- **Damaged text**: invalid JSON (`'{nope'`) gives `undefined` from both `readJson` and `parseJsonSafe`.
- **Blocked storage**: `Storage.prototype.getItem` and `setItem` are mocked to throw. `readJson` returns `undefined` and `writeJson` does not throw.
- **Prefix removal**: `removeByPrefix('session', 'draft:')` removes only keys with that prefix and leaves others (e.g. `'other'`).

## Relationships
This file has no graph neighbors. It imports `parseJsonSafe`, `readJson`, `removeByPrefix` and `writeJson` from the module under test, `safe-storage.ts` (imported through the `@/infrastructure/utils/safe-storage.ts` alias).

## Notes
- Storage areas are named by the strings `'local'` and `'session'`.
- The blocked-storage test uses `vi.spyOn` on `Storage.prototype` and never restores it in this file. Restoration depends on the Vitest config, for example `restoreMocks`.

---
source: tests/unit/infrastructure/safe-storage.spec.ts
generated_at: 2026-12-14T12:23:03.580299+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/safe-storage.spec.ts

## Purpose
Vitest unit tests for the `safe-storage` utility (`src/infrastructure/utils/safe-storage.ts`). They check that JSON round-trips through Web Storage, and that damaged text or blocked storage gives "nothing saved" (`undefined`) and never throws.

## Key elements
- **`beforeEach`**: clears `localStorage` and `sessionStorage` so tests don't affect each other.
- **Round-trip test**: `writeJson('session', 'k', {a:1})` reads back with `readJson('session', 'k')`. The same key read from `'local'` returns `undefined`, so each area is isolated.
- **Undefined-removes test**: calling `writeJson('local', 'k')` with no value removes the key, and `localStorage.getItem` returns a null value.
- **Damaged-text test**: invalid JSON (`'{nope'`) gives `undefined` from both `readJson` and `parseJsonSafe`.
- **Blocked-storage test**: `Storage.prototype.getItem` and `setItem` are mocked to throw. `readJson` returns `undefined`, and `writeJson` does not throw.
- **Prefix-removal test**: `removeByPrefix('session', 'draft:')` removes `draft:1` and leaves `other`.

## Relationships
It has no graph neighbors. It imports `parseJsonSafe`, `readJson`, `removeByPrefix` and `writeJson` from the module aliased as `@/infrastructure/utils/safe-storage.ts`.

## Notes
- Storage areas are named by the strings `'local'` and `'session'`.
- The blocked-storage test uses `vi.spyOn` on `Storage.prototype`. The file has no `vi.restoreAllMocks()` and no `afterEach`. Whether the spies are restored depends on the Vitest config (e.g. `restoreMocks`), which isn't visible here. Because this test runs second-to-last, the prefix test would be affected if mocks persisted.

---
source: tests/unit/infrastructure/safe-storage.spec.ts
generated_at: 2026-12-15T05:34:41.540092+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/safe-storage.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/safe-storage.ts`. They check that JSON can be saved to and read from Web Storage, and that damaged text or blocked storage gives "nothing saved" (`undefined`) instead of a thrown error.

## Key elements
- **`beforeEach`**: clears `localStorage` and `sessionStorage` before every test.
- **Round trip**: `writeJson('session', ...)` followed by `readJson('session', ...)` returns the value. `readJson('local', ...)` for the same key returns `undefined`, so the two storage areas are separate.
- **Undefined removes the key**: calling `writeJson('local', 'k')` with no value removes the key, so `localStorage.getItem('k')` is `null`.
- **Damaged text**: `readJson` and `parseJsonSafe` both return `undefined` for invalid JSON such as `'{nope'`.
- **Blocked storage**: `Storage.prototype.getItem` and `setItem` are mocked with `vi.spyOn` to throw (with the messages `'blocked'` and `'full'`). `readJson` still returns `undefined`, and `writeJson` does not throw.
- **Prefix removal**: `removeByPrefix('session', 'draft:')` deletes `draft:1` and keeps `other`.

## Relationships
- It imports `parseJsonSafe`, `readJson`, `removeByPrefix` and `writeJson` from the safe-storage module (imported as `@/infrastructure/utils/safe-storage.ts`), which is the only module under test.
- The dependency graph lists no neighbors for this file.

## Notes
- Storage areas are chosen with the string keys `'local'` and `'session'`.
- The `vi.spyOn` mocks in the blocked-storage test are never restored in this file. No `restoreAllMocks` call or Vitest restore config is visible here. Whether the mocks leak into the later "removes only keys with the prefix" test depends on the project's Vitest settings.

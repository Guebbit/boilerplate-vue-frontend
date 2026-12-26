---
source: tests/unit/infrastructure/safe-storage.spec.ts
source_sha256: c1694de93abc4ed58fc02eadd299fd9399063f76bd24e4e80c5c7b25a9f90cf8
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:55:56.161416+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/safe-storage.spec.ts

## Purpose
Vitest unit tests for the `safe-storage` utilities (`src/infrastructure/utils/safe-storage.ts`, imported via the `@/infrastructure/utils/safe-storage.ts` alias). They check that JSON values round-trip through Web Storage. They also check that damaged text and blocked storage give "nothing saved" (`undefined`) and never throw.

## Key elements
- **`beforeEach`**: clears `localStorage` and `sessionStorage` so tests don't affect each other.
- **Round-trip test**: `writeJson('session', 'k', {a:1})` can be read back with `readJson('session', ...)`. Reading the same key from `'local'` returns `undefined`, so each area is separate.
- **Undefined-removes test**: calling `writeJson('local', 'k')` with no value removes the key (`localStorage.getItem('k')` is expected to be empty, i.e. the key is gone).
- **Damaged-text test**: invalid JSON (`'{nope'`) makes both `readJson` and `parseJsonSafe` return `undefined`.
- **Blocked-storage test**: `Storage.prototype.getItem` and `setItem` are mocked to throw. `readJson` returns `undefined`, and `writeJson` does not throw.
- **Prefix-removal test**: `removeByPrefix('session', 'draft:')` removes only keys that start with the prefix. Other keys, such as `other`, stay.

## Relationships
Imports `parseJsonSafe`, `readJson`, `removeByPrefix` and `writeJson` from the `safe-storage` module under test. The file has no graph neighbors.

## Notes
- Storage areas are named by the strings `'local'` and `'session'`.
- The blocked-storage test uses `vi.spyOn` on `Storage.prototype` and does not restore the spies. Nothing in the file calls `vi.restoreAllMocks`. Unless the Vitest config restores mocks automatically, the mocks may carry into later tests in the same file. That test is currently the last one that uses `getItem` or `setItem` before the prefix test, and the prefix test does use storage. This depends on the config, which isn't visible here.

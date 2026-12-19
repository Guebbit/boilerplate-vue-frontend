---
source: tests/unit/infrastructure/safe-storage.spec.ts
generated_at: 2026-12-19T04:42:34.589980+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/safe-storage.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/utils/safe-storage.ts`. They check that JSON values survive a round trip through Web Storage. They also check that damaged stored text and blocked or full storage give "nothing saved" (`undefined`) and never throw.

## Key elements
- `beforeEach`: clears `localStorage` and `sessionStorage` so tests don't affect each other.
- **Round-trip test**: `writeJson('session', 'k', {a:1})` reads back with `readJson('session', 'k')`. The same key read from the `'local'` area returns `undefined`, so the two areas are separate.
- **Undefined-removal test**: calling `writeJson('local', 'k')` with no value removes the key. `localStorage.getItem('k')` is then empty.
- **Damaged-text test**: `'{nope'` stored in `localStorage` makes `readJson` return `undefined`. `parseJsonSafe('{nope')` also returns `undefined`.
- **Blocked-storage test**: `Storage.prototype.getItem` and `setItem` are mocked with `vi.spyOn` to throw. `readJson` returns `undefined`, and `writeJson` does not throw.
- **Prefix-removal test**: `removeByPrefix('session', 'draft:')` deletes `draft:1` and keeps `other`.

## Relationships
It imports `parseJsonSafe`, `readJson`, `removeByPrefix` and `writeJson` from the `safe-storage.ts` module under test, and tests only that module. The graph lists no other neighbors.

## Notes
- Storage areas are named by the strings `'local'` and `'session'`.
- The `vi.spyOn` mocks are never restored in this file. The file has no `vi.restoreAllMocks()` call, so whether they persist depends on the Vitest config (for example `restoreMocks`). The blocked-storage test is the last one that relies on `getItem` and `setItem`. The prefix test after it uses `sessionStorage.setItem` and `getItem`, and it would only pass if the mocks are restored somewhere.

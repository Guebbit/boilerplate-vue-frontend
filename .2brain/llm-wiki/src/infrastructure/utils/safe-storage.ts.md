---
source: src/infrastructure/utils/safe-storage.ts
source_sha256: ceb88d8af319ebd3ca02a469acbdcd89718f5c98000d001123fba4c398858f4c
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:14:44.471283+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/safe-storage.ts

## Purpose
Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved", so the `try/catch` is centralized here and the helpers return `undefined` or do nothing on failure.

## Key elements
- `StorageKind` — type `'local' | 'session'`, selecting the storage area.
- `area(kind)` — internal (not exported); resolves the `Storage` object lazily, since even touching `localStorage` can throw.
- `parseJsonSafe(raw)` — parses JSON text; returns `undefined` if it isn't valid JSON. Result is typed `unknown` so callers must validate it.
- `readJson(kind, key)` — reads a key and parses it as JSON. Returns `undefined` if the key is missing, the value isn't JSON, or storage is unavailable.
- `writeJson(kind, key, value?)` — saves `JSON.stringify(value)` under the key; if `value` is `undefined`, removes the key instead. Errors are swallowed.
- `removeByPrefix(kind, prefix)` — removes every key in the area that starts with `prefix`. Silently does nothing if storage is blocked.

## Relationships
No graph neighbors: this file has no imports and no recorded dependents. It is a standalone utility.

## Notes
- Failures are swallowed on purpose. Stored data is treated as a convenience copy and the app works from memory either way, so a failed write costs the next visit, not the current one.
- Callers cannot tell "nothing saved" from "storage blocked" or "invalid JSON"; all return `undefined`.
- Because `undefined` means "remove" in `writeJson`, you cannot store `undefined` as a value. A stored `null` is returned as `null`, not `undefined`.
- Each `try/catch` carries an `eslint-disable no-restricted-syntax` comment, which suggests the project lint config otherwise restricts `try` statements. This is the sanctioned place for them.
- `removeByPrefix` collects keys via `Object.keys(storage)` while calling `removeItem` inside the loop. `Object.keys` returns a snapshot array, so removal during iteration is safe.

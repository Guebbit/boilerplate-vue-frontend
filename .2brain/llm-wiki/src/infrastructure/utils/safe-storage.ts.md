---
source: src/infrastructure/utils/safe-storage.ts
source_sha256: ceb88d8af319ebd3ca02a469acbdcd89718f5c98000d001123fba4c398858f4c
context_sha256: 2a4b8df7f33caa848982824cc63f6076fdb403471cffdb2c992a71798564b627
generated_at: 2026-12-14T10:02:49.923045+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/utils/safe-storage.ts

## Purpose
Wraps Web Storage (`localStorage` / `sessionStorage`) and `JSON.parse` in non-throwing helpers. Both can throw (blocked storage, full quota, malformed text), and every caller treats a throw as "nothing saved". The `try/catch` therefore lives here once, and the helpers return `undefined` or do nothing on failure.

## Key elements
- `StorageKind` — `'local' | 'session'`; selects the storage area.
- `area(kind)` (private) — resolves the `Storage` object lazily, since even accessing `localStorage` can throw.
- `parseJsonSafe(raw)` — `JSON.parse` that returns `undefined` for non-JSON text. The result is typed `unknown`.
- `readJson(kind, key)` — reads a key and parses it. Returns `undefined` if the key is missing, the value is not JSON, or storage is unavailable.
- `writeJson(kind, key, value?)` — saves `JSON.stringify(value)` under the key, or removes the key when `value` is `undefined`. Errors are swallowed.
- `removeByPrefix(kind, prefix)` — removes every key in the area that starts with `prefix`. It does nothing if storage is blocked.

## Relationships
- `tests/cross-cutting/module-map.spec.ts` is the only listed neighbor. Nothing in this file's content indicates what that spec checks, so no further interaction is described here.

## Notes
- Failures are swallowed on purpose. Persisted data is a convenience copy and the app keeps working from memory, so a failed write costs the next visit, not the current one.
- Each `try/catch` carries an `eslint-disable no-restricted-syntax` comment with a justification. This suggests the project lint rules otherwise restrict `try/catch`.
- Callers get `unknown` back and must validate the shape themselves.
- `readJson` cannot distinguish "missing", "not JSON" and "storage blocked". All return `undefined`.
- Storing `undefined` removes the key rather than writing it.

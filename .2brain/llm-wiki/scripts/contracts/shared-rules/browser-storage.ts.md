---
source: scripts/contracts/shared-rules/browser-storage.ts
source_sha256: 5b5b97b51b443cb0fcca427ec19e6c01ac5fd9cf1eacc46dc7d638ef49ea91e4
context_sha256: 5f9e36077007c26ae5cba1710bc61b6eee16f55fd777a19b92e8a7148fbba263
generated_at: 2026-12-14T07:43:44.537370+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/browser-storage.ts

## Purpose
Builds the browser-storage inventory (the rows behind the privacy page's table) by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows, and each module's rows. Rows name a group rather than a position, so modules can't collide on ordering. The file is pure (no filesystem access), so tests can exercise every error path directly.

## Key elements
- `STORAGE_GROUPS` — the ordered group list: `'sign-in'`, `'choices'`, `'cart'`, `'consent'`. This is the display order of the table.
- `buildBrowserStorage(shell, modules, synced)` — the main export. It merges the sources into a `BrowserStorageDocument`.
  - Backend cookies are added first, all in the `sign-in` group, owner `backend`. They carry only `name`, `setter`, `kind` and `necessity`.
  - Shell rows are added next (owner `shell`), then each module's rows (owner is the module folder name), in the order `modules` lists them.
  - It throws if an id is declared twice. The message is either "also a backend cookie" or "declared by both X and Y".
  - It throws if two rows share a stored name.
  - It sorts stably by group index, then drops the internal `group` field.
- `BrowserStorageDocument` — the return type: `items` (rows in display order) and `names` (stored name by id).
- `InventoryRow` (internal, not exported) — the output row shape: `id`, `name`, `setter` (`backend`/`frontend`/`library`), `kind` (`cookie`/`localStorage`/`sessionStorage`), `necessity` (`necessary`/`consent`), optional `when` (`analytics`/`faro`), and `owner`.

## Relationships
- `scripts/contracts/shared-rules/rules.ts` — supplies the `BrowserStorageRules` (shell and per-module parsed YAML) and `SyncedCookies` (parsed backend cookies) types. Only type imports are used.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` — the unit spec for the shared rules. It can drive `buildBrowserStorage` with in-memory data because the function does no I/O.

## Notes
- Within a group, order is: backend cookies, then shell rows, then modules in the order of the `modules` record. This relies on `toSorted` being stable.
- A cookie the backend adds becomes a `sign-in` row automatically, with no placement needed.
- The duplicate-name check runs over all rows, not just within a group.
- The `@see` tag points to `docs/understand/shared-rules.md`.

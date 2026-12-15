---
source: scripts/contracts/shared-rules/browser-storage.ts
source_sha256: 5b5b97b51b443cb0fcca427ec19e6c01ac5fd9cf1eacc46dc7d638ef49ea91e4
context_sha256: 5f9e36077007c26ae5cba1710bc61b6eee16f55fd777a19b92e8a7148fbba263
generated_at: 2026-12-14T09:31:25.319050+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/contracts/shared-rules/browser-storage.ts

## Purpose
Builds the browser-storage inventory, the list behind the privacy page's table, by merging three sources: the backend's cookies (synced in as `contracts/cookies.yaml`), the shell's own rows and each module's own rows. It is pure, with no filesystem access, so tests can exercise every error case directly. Its output is what the generated file is written from.

## Key elements
- `STORAGE_GROUPS`: the ordered group names `['sign-in', 'choices', 'cart', 'consent']`. This is the order the table shows them in. Rows name a group, never a numeric position.
- `buildBrowserStorage(shell, modules, synced)`: the only function. It returns a `BrowserStorageDocument`.
  - Backend cookies are added first, each placed in the `sign-in` group with `owner: 'backend'`. They carry `name`, `setter`, `kind` and `necessity` from the synced data.
  - Shell rows are added next (owner `shell`), then each module's rows (owner is the module folder name).
  - Rows are stable-sorted by group index with `toSorted`. Within a group the order is backend, then shell, then modules in the order of the `modules` record. The internal `group` field is dropped from the output.
- `BrowserStorageDocument`: `{ items, names }`. `items` holds the rows in display order. `names` maps each row id to its stored name.
- `InventoryRow` (not exported): `id`, `name`, `setter` (`backend`/`frontend`/`library`), `kind` (`cookie`/`localStorage`/`sessionStorage`), `necessity` (`necessary`/`consent`), optional `when` (`analytics`/`faro`) and `owner`.

## Relationships
- `./rules` supplies the input types `BrowserStorageRules` (shell and module rows, read from `.items`) and `SyncedCookies` (read from `.cookies`). Only types are imported.
- `tests/unit/scripts/contracts/shared-rules.spec.ts` is the associated unit test. The file's purity exists so that spec can trigger each refusal without touching the filesystem.

## Notes
- It throws `Error` in three cases:
  - An id is declared by two sources. The message differs when the earlier holder is the backend (`... is also a backend cookie`) and when it isn't (`... declared by both X and Y`).
  - Two rows share a stored `name`. The message does not say which names collide.
- A cookie the backend adds becomes a `sign-in` row automatically, with no placement needed.
- Shell and module rows are passed through as `Unplaced`, so each must supply its own `group`. Nothing in this file validates that the group is one of `STORAGE_GROUPS`. An unknown group would give `indexOf` of `-1` and sort first.
- Further context is in `docs/understand/shared-rules.md`.

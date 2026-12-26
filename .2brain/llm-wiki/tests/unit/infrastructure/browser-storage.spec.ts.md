---
source: tests/unit/infrastructure/browser-storage.spec.ts
source_sha256: 6c7765e61e24b67ebb5e0bad5d74b7da5d787a8ae73faaa751b4a8f26949cef0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:53:02.099600+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/browser-storage.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/browser-storage.ts`, the inventory of what the app stores in a browser (cookies, `localStorage`, `sessionStorage`). The tests check that every named item has a row, that the rows match the backend's cookie contract, that each row has translated text for the privacy page, and that features the deployment didn't configure are left out.

## Key elements
- **`describe('the inventory')`**
  - Every id in `BROWSER_STORAGE_ITEMS` matches a key of `BROWSER_STORAGE_NAME`, and no stored name is used twice.
  - Every cookie in `contracts/cookies.yaml` (parsed with `yaml`) is in the inventory under the name the backend declared. The test asserts the file has at least one cookie, so a missing or empty file can't pass trivially.
  - The inventory contains all three kinds: `cookie`, `localStorage` and `sessionStorage`.
  - For both English and Italian (`it.each`), each row has a non-empty `purpose` and `lifetime`.
- **`Dictionary` interface**: types the part of a locale file under `browser-storage.rows` that the tests read.
- **`names(conditions)` helper**: calls `browserStorageFor({ analytics, faro })` and returns the row ids.
- **`describe('browserStorageFor')`**
  - With `analytics: false`, the `analyticsConsent`, `umamiDisabled` and `faroNavigation` rows are absent, and `session` is still present.
  - `faroNavigation` appears only when `faro` is true.
  - Only `faroNavigation` has `necessity === 'consent'`.

## Relationships
No graph neighbors are listed, so this page records no dependency-graph relationships. The file imports `BROWSER_STORAGE_ITEMS`, `BROWSER_STORAGE_NAME` and `browserStorageFor` from the module under test. It also reads the English and Italian locale JSON files (`en.json`, `it.json`), the backend cookie contract `contracts/cookies.yaml`, and, for module-owned rows, `src/modules/<owner>/locales/<code>.json` from disk.

## Notes
- Locale lookup: a row is found in the shared dictionary first. Otherwise, if its `owner` is not `backend` or `shell`, the test falls back to the owning module's locale file. Rows owned by `backend` or `shell` must therefore be in the shared dictionary.
- File paths are relative (`contracts/cookies.yaml`, `src/modules/...`), so the tests assume they run from the repository root.
- The tests use `toSorted()`, so they need a runtime that supports it.

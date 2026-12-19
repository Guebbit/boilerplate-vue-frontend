---
source: tests/unit/infrastructure/browser-storage.spec.ts
generated_at: 2026-12-19T06:36:25.644459+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/browser-storage.spec.ts

## Purpose
Vitest unit tests for `src/infrastructure/browser-storage.ts`, the inventory of everything the app leaves in a browser (cookies, localStorage, sessionStorage). The tests check that the inventory is complete, matches the backend's cookie contract, has translations for the privacy page table, and drops items tied to features the deployment didn't configure.

## Key elements
- **`describe('the inventory')`**
  - Every id in `BROWSER_STORAGE_ITEMS` has a matching key in `BROWSER_STORAGE_NAME`, and no storage name is used twice.
  - Every cookie in `contracts/cookies.yaml` (parsed with `yaml`) is in the inventory under the name the backend declared. The test first asserts the contract has at least one cookie, so an empty or missing file can't make it pass.
  - The items cover all three kinds: `cookie`, `localStorage` and `sessionStorage`.
  - A parameterised test (`it.each`) over English and Italian checks that every row has a non-empty `purpose` and `lifetime`.
- **`names(conditions)`**: a local helper that returns the ids from `browserStorageFor({ analytics, faro })`.
- **`describe('browserStorageFor')`**
  - With no analytics, `analyticsConsent`, `umamiDisabled` and `faroNavigation` are left out, and `session` is kept.
  - `faroNavigation` appears only when `faro` is true.
  - Only `faroNavigation` has `necessity === 'consent'`.

## Relationships
This file has no neighbors in the dependency graph. It imports `BROWSER_STORAGE_ITEMS`, `BROWSER_STORAGE_NAME` and `browserStorageFor` from the module under test, and reads locale JSON files, `src/modules/<owner>/locales/<code>.json` and `contracts/cookies.yaml` from disk.

## Notes
- Translation lookup tries the shared dictionary first, at `browser-storage.rows.<id>`. If the row isn't there, it falls back to the owning module's locale file. Rows owned by `backend` or `shell` have no module file, so they must be in the shared dictionary.
- File reads use relative paths (`contracts/cookies.yaml`, `src/modules/...`), so the tests assume vitest runs from the repository root.
- The `Dictionary` interface and a cast describe only the part of a locale file the test reads. A missing row fails the `purpose` and `lifetime` expectations.

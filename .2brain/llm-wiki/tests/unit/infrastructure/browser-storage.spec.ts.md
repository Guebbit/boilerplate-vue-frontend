---
source: tests/unit/infrastructure/browser-storage.spec.ts
generated_at: 2026-12-14T12:17:01.874494+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/browser-storage.spec.ts

## Purpose
Vitest unit tests for the browser-storage inventory module (imported as `@/infrastructure/browser-storage.ts`). That module lists everything the app stores in a browser (cookies, `localStorage`, `sessionStorage`). The tests check that the inventory is complete, matches the backend's cookie contract, has translated text for the privacy page in every language, and hides rows for features a deployment didn't configure.

## Key elements
- **`describe('the inventory')`**
  - Every id in `BROWSER_STORAGE_ITEMS` has a matching key in `BROWSER_STORAGE_NAME`, and no name is used twice.
  - Every cookie in the backend cookie contract (`contracts/cookies.yaml`, parsed with `yaml`) appears in `BROWSER_STORAGE_NAME` under the name the backend declared. The test asserts the contract lists at least one cookie, so a missing or empty file can't make it pass trivially.
  - The inventory contains all three kinds: `cookie`, `localStorage` and `sessionStorage`.
  - For both English (`en`) and Italian (`it`), every row has a non-empty `purpose` and `lifetime` under `browser-storage.rows.<id>`.
    - The row is looked up in the shared locale dictionary (the `en` and `it` JSON files under `@/locales`) first.
    - If it isn't there, the test falls back to `src/modules/<owner>/locales/<code>.json`.
    - The fallback is skipped when `owner` is `backend` or `shell`.
- **`names(conditions)`** is a local helper. It returns the row ids from `browserStorageFor({ analytics, faro })`.
- **`describe('browserStorageFor')`**
  - With `analytics: false`, `analyticsConsent`, `umamiDisabled` and `faroNavigation` are omitted, and `session` is still present.
  - `faroNavigation` appears only when `faro` is true.
  - `faroNavigation` is the only item with `necessity === 'consent'`.

## Relationships
No graph neighbors are listed, so the file has no tracked dependency-graph links. At runtime it reads:
- The browser-storage module under test (`BROWSER_STORAGE_ITEMS`, `BROWSER_STORAGE_NAME`, `browserStorageFor`).
- The backend cookie contract file and the shared and per-module locale JSON files, via imports and `readFileSync`.

## Notes
- Several tests read files relative to the working directory (`contracts/cookies.yaml`, `src/modules/...`), so they assume Vitest runs from the repo root.
- The locale test uses a local `Dictionary` interface and a type cast. A row missing from every locale file fails the `purpose` and `lifetime` expectations, and the failure message names the row id.
- The `browserStorageFor` tests expect `faroNavigation` to be absent when `analytics` is false, even if `faro` is true. The tests never pass `faro: true` with `analytics: false`.

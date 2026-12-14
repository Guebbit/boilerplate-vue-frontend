---
source: tests/unit/infrastructure/browser-storage.spec.ts
source_sha256: 6c7765e61e24b67ebb5e0bad5d74b7da5d787a8ae73faaa751b4a8f26949cef0
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:02:02.337827+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/browser-storage.spec.ts

## Purpose
Vitest unit tests for the `browser-storage.ts` module under `src/infrastructure/`, the inventory of everything the app stores in a visitor's browser (cookies, `localStorage`, `sessionStorage`). Each named item gets one row with translated text for the privacy page, and items tied to features a deployment did not configure are omitted.

## Key elements
- **`describe('the inventory')`**
  - Checks that `BROWSER_STORAGE_ITEMS` ids match the keys of `BROWSER_STORAGE_NAME` exactly, and that no browser name is used twice.
  - Parses the backend's cookie declaration (`contracts/cookies.yaml`) and checks that every declared cookie id is in the inventory with the same `name`. It first asserts the file lists at least one cookie, so the check can't pass vacuously.
  - Checks that the inventory covers all three kinds: `cookie`, `localStorage`, `sessionStorage`.
  - Parametrised over English and Italian (the shared `en` and `it` locale JSON files): every row must have a non-empty `purpose` and `lifetime`. The row is looked up under `browser-storage.rows.<id>` in the shared locale. If it isn't there, it is looked up in the owning module's `locales/<code>.json` under `src/modules/<owner>/`. Items owned by `backend` or `shell` have no module fallback.
- **`names(conditions)`** — helper that returns the ids from `browserStorageFor({ analytics, faro })`.
- **`describe('browserStorageFor')`**
  - With no analytics, `analyticsConsent`, `umamiDisabled` and `faroNavigation` are excluded, and `session` is still included.
  - `faroNavigation` appears only when `faro` is true.
  - `faroNavigation` is the only item with `necessity === 'consent'`.

## Relationships
This file has no graph neighbors; it is not linked to other files through the dependency graph. It does read the code under test, `BROWSER_STORAGE_ITEMS`, `BROWSER_STORAGE_NAME` and `browserStorageFor`, along with locale and contract data, directly.

## Notes
- Paths under `contracts/` and `src/modules/` are relative, so the tests assume they run from the repo root.
- A local `Dictionary` interface types the locale shape. The test's expectations fail when a row exists in neither the shared nor the owner's locale file.

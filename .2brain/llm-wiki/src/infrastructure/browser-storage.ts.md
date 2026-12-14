---
source: src/infrastructure/browser-storage.ts
generated_at: 2026-12-14T08:07:33.980088+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/browser-storage.ts

## Purpose
Single inventory of every cookie and storage key the app leaves in a visitor's browser (including cookies set by the backend). Each item is one row, written once, and used both by the code that sets or reads the item (for its name) and by the privacy page (`#cookies`), which renders it as a table. Purpose and lifetime text are translation keys under `browser-storage.rows.<id>`, not strings in this file.

## Key elements
- `BrowserStorageKind` — where an item lives: `'cookie' | 'localStorage' | 'sessionStorage'`.
- `BrowserStorageSetter` — who writes it: `'backend' | 'frontend' | 'library'`.
- `BrowserStorageNecessity` — `'necessary'` (exempt under ePrivacy Art. 5(3)) or `'consent'` (exists only after the visitor agreed).
- `BrowserStorageCondition` — `'analytics'` (Umami or Faro configured, so the consent banner exists) or `'faro'` (a Faro receiver is configured).
- `BrowserStorageItem` — the row shape: `id`, `kind`, `setter`, `party` (always `'first'`), `necessity`, `owner`, and optional `when`.
- `BROWSER_STORAGE_NAME` — map of item id to the name it is stored under, re-exported from `BROWSER_STORAGE_NAMES`. Code that sets or reads an item imports its name from here.
- `SIX_MONTHS_DAYS` — `183`; lifetime of a remembered answer and of the guided-tour record.
- `BROWSER_STORAGE_ITEMS` — full inventory in privacy-page display order, built from `BROWSER_STORAGE_DATA` with `party: 'first'` added to each row.
- `browserStorageFor({ analytics, faro })` — returns the items that can exist in this deployment, dropping those whose `when` condition is false.

## Notes
- The data is generated. The doc comments say it is built from the backend's synced cookie list, `shared/rules/browser-storage.yaml` and each module's own `browser-storage.yaml`, so add or change rows there rather than here. The values come from `./browser-storage.generated` (`BROWSER_STORAGE_DATA`, `BROWSER_STORAGE_NAMES`).
- The module doc points to `boilerplate-node-backend/docs/understand/data-protection.md` for the legal reading of `necessary` vs `consent`.
- `BrowserStorageItem.id` is typed as `keyof typeof BROWSER_STORAGE_NAME`, so ids and names cannot drift apart.
- `owner` is `backend` for backend-set cookies, `shell` for the app's own, or the folder of the module that declares the item in its `browser-storage.yaml`.
- `party` is always `'first'`. A vendor widget that sets its own cookies is named on the page instead (see the antibot note).
- Wording for purpose and lifetime is edited at runtime through translations (`browser-storage.rows.<id>.purpose` and `.lifetime`).

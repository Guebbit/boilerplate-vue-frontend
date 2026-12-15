---
source: src/infrastructure/browser-storage.ts
source_sha256: 74a4c62df99de28ffbd477a9ad333c3ca06ba480f608e1c2228c40b1a6d9e074
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-15T05:19:09.529449+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/browser-storage.ts

## Purpose
Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. The purpose and lifetime text of each row lives in translation keys (`browser-storage.rows.<id>.purpose` / `.lifetime`), so it can be edited at runtime.

## Key elements
- **`BrowserStorageKind`**: `'cookie' | 'localStorage' | 'sessionStorage'`. Where an item is kept.
- **`BrowserStorageSetter`**: `'backend' | 'frontend' | 'library'`. Who writes the item.
- **`BrowserStorageNecessity`**: `'necessary' | 'consent'`. Necessary items are exempt from consent under ePrivacy Art. 5(3). Consent items exist only after the visitor agrees.
- **`BrowserStorageCondition`**: `'analytics' | 'faro'`. Conditions under which an item exists at all. `analytics` means Umami or Faro is configured, so the consent banner exists. `faro` means a Faro receiver is configured.
- **`BrowserStorageItem`**: the row shape. Its fields are `id`, `kind`, `setter`, `party` (always `'first'`), `necessity`, `owner` and optional `when`.
  - `id` is a key of `BROWSER_STORAGE_NAME`.
  - `owner` is `backend`, `shell`, or the folder of the module that declares the item.
- **`BROWSER_STORAGE_NAME`**: the name each item is stored under, re-exported from `BROWSER_STORAGE_NAMES`. Setting and reading code imports names from here.
- **`SIX_MONTHS_DAYS`**: `183`. The lifetime of a remembered answer and of the guided-tour record.
- **`BROWSER_STORAGE_ITEMS`**: the full inventory in privacy-page display order. It maps `BROWSER_STORAGE_DATA` and adds `party: 'first'` to each row.
- **`browserStorageFor({ analytics, faro })`**: returns the items that apply to this deployment. It drops any item whose `when` condition is false.

## Relationships
- This file has no neighbors in the dependency graph, so no other files in the graph interact with it directly.

## Notes
- The inventory is data, not hand-written here. `BROWSER_STORAGE_DATA` and `BROWSER_STORAGE_NAMES` come from a generated module, so to add or change an item, edit the sources that feed it rather than this file.
- Display order is: sign-in, then visitor choices, then cart memory, then consent-only items.
- Every item is first-party. Vendor widgets that set their own cookies are named on the privacy page instead (the antibot note).

---
source: src/infrastructure/browser-storage.ts
source_sha256: 74a4c62df99de28ffbd477a9ad333c3ca06ba480f608e1c2228c40b1a6d9e074
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:55:37.689272+00:00
model: claude-code:claude-sonnet-5-5
---

# src/infrastructure/browser-storage.ts

## Purpose
Single inventory of every cookie and storage key the app leaves in a visitor's browser, including cookies set by the backend. Each item is one row, defined once. The code that sets an item reads its name from here, and the privacy page (`#cookies`) renders the rows as a table. Purpose and lifetime text are not stored here. They are translation keys under `browser-storage.rows.<id>`, so they can be edited at runtime like any other text.

## Key elements
- `BrowserStorageKind`: `'cookie' | 'localStorage' | 'sessionStorage'`, where the item is kept.
- `BrowserStorageSetter`: `'backend' | 'frontend' | 'library'`, who writes it.
- `BrowserStorageNecessity`: `'necessary'` (exempt under ePrivacy Art. 5(3)) or `'consent'` (exists only after the visitor agreed).
- `BrowserStorageCondition`: `'analytics'` (Umami or Faro configured, so the consent banner exists) or `'faro'` (a Faro receiver is configured).
- `BrowserStorageItem`: one row, with these fields:
  - `id`: a key of `BROWSER_STORAGE_NAME`, also used for the translation keys `.purpose` and `.lifetime`.
  - `kind`, `setter` and `necessity`.
  - `party`: always `'first'`.
  - `owner`: `backend`, `shell`, or the module folder that declares the item.
  - `when?`: an optional condition.
- `BROWSER_STORAGE_NAME`: re-export of `BROWSER_STORAGE_NAMES`. Setting and reading code imports names from here so the list cannot drift from what the browser holds.
- `SIX_MONTHS_DAYS` (`183`): lifetime of a remembered answer and of the guided-tour record.
- `BROWSER_STORAGE_ITEMS`: the full inventory in privacy-page order (sign-in, choices, cart, then consent-only items). It is the generated row data with `party: 'first'` added to each row.
- `browserStorageFor({ analytics, faro })`: filters the inventory to items with no `when` or whose condition is true in this deployment, so the page never lists a cookie the site cannot set.

## Relationships
No graph neighbors are listed for this file, so no tracked interactions with other files are documented here.

## Notes
- This file does not hold the item data itself; it wraps pre-built row data and names. Change the underlying sources, not this file, to add or edit items.
- Cookies the backend sets are listed too, since the browser holds them all the same.
- `party` is fixed to `'first'`. A vendor widget that sets its own cookies is named on the page instead (see the antibot note).

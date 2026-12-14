---
source: src/ui/molecules/BrowserStorageRow.vue
source_sha256: 123c5a2781c2a251e2d548945cee5a6cdd61b555e279268a634f4cdf015219c7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:31:42.120160+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/BrowserStorageRow.vue

## Purpose
A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. The table's owner and each module that fills it use this same row component, so the cells stay consistent.

## Key elements
- **Props** (via `defineProps`):
  - `item: BrowserStorageItem` — the cookie or storage key the row describes.
  - `lifetime?: string` — optional text for the lifetime cell, for rows whose lifetime is stated by the deployment at runtime. If absent, the row's own `lifetime` translation is used.
- **Template** — a `<tr>` with `data-test="storage-row-{item.id}"`:
  - A `<th scope="row">` holding `<code>` with `BROWSER_STORAGE_NAME[item.id]`, followed by a default `<slot />` for extra content next to the name.
  - Six `<td>` cells: kind, setter, party, purpose, lifetime, necessity.
- **`t`** — translation function from `useI18n()`.

## Relationships
- No graph neighbors are listed for this file, so no interactions with other files in the dependency graph are documented here.

## Notes
- All cell text comes from translation keys under `browser-storage`:
  - `kind.<kind>`
  - `setter.<setter>`
  - `party.<party>`
  - `necessity.<necessity>`
  - `rows.<id>.purpose`
  - `rows.<id>.lifetime`
- The `lifetime` prop overrides only the lifetime cell. It is used as-is, with no translation.
- The component renders only the `<tr>`, so it must be placed inside a table body.

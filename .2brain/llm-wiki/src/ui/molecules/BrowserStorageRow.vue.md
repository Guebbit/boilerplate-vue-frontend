---
source: src/ui/molecules/BrowserStorageRow.vue
generated_at: 2026-12-19T06:24:39.664057+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/BrowserStorageRow.vue

## Purpose
Renders a single `<tr>` of the privacy page's cookies-and-storage table. Each row shows the item's name followed by its kind, setter, party, purpose, lifetime and necessity, with every cell text coming from a translation key under `browser-storage`. The table's owner and each module that fills it use this same row component, so the cells stay consistent.

## Key elements
- **Props**
  - `item: BrowserStorageItem`: the cookie or storage key the row describes.
  - `lifetime?: string`: optional text for the lifetime cell, for rows whose lifetime the deployment states at runtime. If absent, the row's own `browser-storage.rows.<id>.lifetime` translation is used.
- **Default slot**: rendered inside the `<th scope="row">`, after the name.
- **Name cell**: `<th scope="row">` with `<code>{{ BROWSER_STORAGE_NAME[item.id] }}</code>`.
- **Data cells** (`<td>`, via `useI18n().t`):
  - kind: `browser-storage.kind.<item.kind>`
  - setter: `browser-storage.setter.<item.setter>`
  - party: `browser-storage.party.<item.party>`
  - purpose: `browser-storage.rows.<item.id>.purpose`
  - lifetime: the `lifetime` prop, else `browser-storage.rows.<item.id>.lifetime`
  - necessity: `browser-storage.necessity.<item.necessity>`
- **Test hook**: the `<tr>` has `data-test="storage-row-<item.id>"`.

## Relationships
- The file has no graph neighbors. It imports `vue-i18n` for all cell text, plus `BROWSER_STORAGE_NAME` and the `BrowserStorageItem` type from `@/infrastructure/browser-storage.ts`. These are plain imports, not graph neighbors. The name map supplies the displayed name, and the item supplies the ids and enum values that build the translation keys.
- Its doc comment says the table's owner and the modules that fill the table render it.

## Notes
- The component outputs a bare `<tr>`, so it must be placed inside a `<table>`, normally within a `<tbody>`.
- Every `item.id`, `kind`, `setter`, `party` and `necessity` value needs a matching translation key under `browser-storage`. Otherwise the cell shows vue-i18n's missing-key fallback.

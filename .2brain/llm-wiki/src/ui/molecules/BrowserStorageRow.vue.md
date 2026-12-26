---
source: src/ui/molecules/BrowserStorageRow.vue
source_sha256: 123c5a2781c2a251e2d548945cee5a6cdd61b555e279268a634f4cdf015219c7
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:44:06.798524+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/BrowserStorageRow.vue

## Purpose
A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. The table's owner and each module that fills it use this same row component, so the cells stay consistent. Every cell's text comes from a translation key under `browser-storage`.

## Key elements
- **Props**
  - `item: BrowserStorageItem` is the cookie or storage key the row describes.
  - `lifetime?: string` overrides the lifetime cell for rows whose lifetime the deployment states at runtime. When it is absent, the row's own `browser-storage.rows.<id>.lifetime` translation is used.
- **`t`** comes from `useI18n()` and translates every cell.
- **Template**
  - The `<tr>` carries `data-test="storage-row-<item.id>"`.
  - The first cell is `<th scope="row">`. It holds `<code>` with `BROWSER_STORAGE_NAME[item.id]` and a default `<slot />`.
  - The remaining cells are `<td>`s, in order:
    - kind: `browser-storage.kind.<kind>`
    - setter: `browser-storage.setter.<setter>`
    - party: `browser-storage.party.<party>`
    - purpose: `browser-storage.rows.<id>.purpose`
    - lifetime: the `lifetime` prop, or `browser-storage.rows.<id>.lifetime`
    - necessity: `browser-storage.necessity.<necessity>`

## Relationships
- It has no graph neighbors. It doesn't import its parent table or any of the modules that fill it. Its doc comment says they render it.
- Its only dependencies are `vue-i18n`, which supplies the translations for all cell text, and an external module that supplies the `BROWSER_STORAGE_NAME` map and the `BrowserStorageItem` type.

## Notes
- The default slot sits inside the name `<th>`, after the `<code>` name, so callers can add extra content there.
- The translation keys are built dynamically from item fields. Each new `id`, `kind`, `setter`, `party` or `necessity` value therefore needs matching entries under `browser-storage` in the locale files.

---
source: src/ui/molecules/BrowserStorageRow.vue
generated_at: 2026-12-14T11:28:56.189277+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/molecules/BrowserStorageRow.vue

## Purpose
A Vue single-file component that renders one `<tr>` of the privacy page's cookies-and-storage table. Each cell is a translation key under `browser-storage`. The table's owner and every module that fills the table render this same row component, so the cells stay consistent.

## Key elements
- **Props**
  - `item: BrowserStorageItem` is the cookie or storage key the row describes. It provides `id`, `kind`, `setter`, `party` and `necessity`.
  - `lifetime?: string` overrides the lifetime cell for rows whose lifetime the deployment states at runtime. If absent, the row's own `browser-storage.rows.<id>.lifetime` translation is used.
- **`useI18n()`**: supplies `t` for all cell text.
- **Template**: `<tr data-test="storage-row-{item.id}">`. The row contains:
  - A `<th scope="row">` with the storage name in `<code>` (from `BROWSER_STORAGE_NAME[item.id]`) and a default `<slot />`.
  - Six `<td>` cells in this order:
    1. kind
    2. setter
    3. party
    4. purpose
    5. lifetime
    6. necessity
  - The kind, setter, party and necessity cells use `browser-storage.kind.*`, `.setter.*`, `.party.*` and `.necessity.*`. The purpose and lifetime cells use `browser-storage.rows.<id>.purpose` and `.lifetime`.

## Relationships
- No graph neighbors are listed for this file.
- It imports `BROWSER_STORAGE_NAME` and the `BrowserStorageItem` type from `@/infrastructure/browser-storage.ts`, and uses `vue-i18n` for translations.

## Notes
- The default slot renders inside the row header, after the name. It is the place for extra content next to the name.
- The row must be placed inside a table body. It emits only a `<tr>`.
- Every `item.id` needs `purpose` and `lifetime` translations under `browser-storage.rows.<id>`, although `lifetime` is only used when the prop is not passed.
- The `data-test` attribute (`storage-row-<id>`) is the selector for tests.

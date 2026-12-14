---
source: src/modules/admin-key/components/AdminKeyStorageRows.vue
source_sha256: 29ecc73302acf07e5b3e3cb6f27dbf3d1dc4100abdef538d4b2c5ae83efc07f6
context_sha256: d6cbd48b9d84575a0bf52ef666ae2af5a7d356cd6155209152a94a9f1b659996
generated_at: 2026-12-14T08:18:16.028028+00:00
model: claude-code:claude-sonnet-5-5
---

# src/modules/admin-key/components/AdminKeyStorageRows.vue

## Purpose
Renders the cookies-and-storage rows owned by the `admin-key` module, describing the key a visitor typed and that the browser keeps. It is contributed to the `privacy-storage` slot as a single `<tbody>`. A build without `admin-key` therefore lists none of these rows.

## Key elements
- `items`: the `BROWSER_STORAGE_ITEMS` constant filtered to entries whose `owner === 'admin-key'`. These are the rows the module declares in its own `browser-storage.yaml`.
- Template: a `<tbody>` containing one `BrowserStorageRow` per item. Rows are keyed by `item.id` and receive the item as the `item` prop.

## Relationships
- `src/modules/admin-key/tests/admin-key-storage-rows.spec.ts` is the spec that covers this component.

## Notes
- The component has no props, state, or logic beyond the owner filter. To add or change rows, edit the module's `browser-storage.yaml`, not this file.
- Which rows appear depends on the owner string `'admin-key'` matching the `owner` field in the storage items.

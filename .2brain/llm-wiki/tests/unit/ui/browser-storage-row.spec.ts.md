---
source: tests/unit/ui/browser-storage-row.spec.ts
generated_at: 2026-12-14T12:42:06.587351+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/browser-storage-row.spec.ts

## Purpose
Unit tests for the `BrowserStorageRow.vue` component, one row of the cookies-and-storage table. Cells are translation keys, so the tests don't assert on them. They cover only the default slot, which the table's owner can use to add content beside the name in the row header.

## Key elements
- `item`: the first entry of `BROWSER_STORAGE_ITEMS`, so real translations exist. The file throws at load time if the table is empty.
- `mountRow(slots)`: creates a `<tbody>`, appends it to `document.body`, and mounts `BrowserStorageRow` into it with `props: { item }`, the `i18n` plugin, and `attachTo`. A `<tbody>` is used because a `<tr>` is only valid inside a table.
- `beforeAll(() => loadLocale('en'))`: loads the English locale before the tests run.
- Test "renders the slot content beside the name in the row header": slots `<span data-test="extra">`. It asserts the span is inside `th` with the text `only here`, and that `th code` shows `BROWSER_STORAGE_NAME[item.id]`.
- Test "renders just the name when nothing is slotted": asserts the `th` text equals `BROWSER_STORAGE_NAME[item.id]`.

## Relationships
- This file has no graph neighbors. It imports `BrowserStorageRow.vue`, the browser-storage table data (`BROWSER_STORAGE_ITEMS`, `BROWSER_STORAGE_NAME`) and the i18n setup (`i18n`, `loadLocale`) through path aliases, but none of these are tracked as dependency-graph neighbors.
- Uses `vitest` and `@vue/test-utils`.

## Notes
- Each test calls `wrapper.unmount()` at the end. The `<tbody>` elements stay in `document.body`.
- The tests depend on the first table item. They compare against `BROWSER_STORAGE_NAME[item.id]` instead of hard-coded text.

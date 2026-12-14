---
source: tests/unit/ui/browser-storage-row.spec.ts
source_sha256: 6af78092b25c2decd5845efc9816ee69bff636606f80ec71c557e81b7ee36e27
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:25:58.334852+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/browser-storage-row.spec.ts

## Purpose
Vitest unit tests for the `BrowserStorageRow.vue` component, one row of the cookies-and-storage table. The row's cells are translation keys, so the tests only cover what the table's owner adds: the default slot, which renders beside the name in the row header (`<th>`).

## Key elements
- **`beforeAll(() => loadLocale('en'))`**: loads the English locale so the row's translations resolve.
- **`item`**: the first entry of `BROWSER_STORAGE_ITEMS`, a real table item with real translations. The file throws at load time if the table is empty.
- **`mountRow(slots)`**: appends a `<tbody>` to `document.body` and mounts `BrowserStorageRow` into it with `props: { item }`, the optional default slot, and the `i18n` plugin. A `<tbody>` is used because a `<tr>` is only valid inside a table.
- **Test "renders the slot content beside the name in the row header"**: mounts with a `<span data-test="extra">` slot. It asserts that the span is inside `th` with its text, and that `th code` shows `BROWSER_STORAGE_NAME[item.id]`.
- **Test "renders just the name when nothing is slotted"**: mounts with no slot. It asserts that the `th` text is exactly `BROWSER_STORAGE_NAME[item.id]`.

## Relationships
- The dependency graph lists no neighbors for this file, so no graph-level interactions are recorded.
- In the source, it imports the component under test, the browser-storage data module and the i18n module, but none of these appear as graph neighbors.

## Notes
- Each test calls `wrapper.unmount()` itself. The `<tbody>` elements it appended to `document.body` are not removed.
- The name is expected inside a `<code>` element within `th`.

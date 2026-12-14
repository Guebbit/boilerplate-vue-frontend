---
source: src/ui/organisms/data-table-headers.ts
source_sha256: 1ab77534a2596bfac7641ce7b5d81e5e1b2d20497dbf30b2b1b6b6a72d9a4441
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:36:10.320566+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/data-table-headers.ts

## Purpose
Defines the column definition type that `DataTable` accepts. It lives in its own module rather than as `<script setup>` exports because the column type is a union, and `<script setup>` allows an exported `interface` but not an exported `type`.

## Key elements
- `CoreDataTableHeader<T>` (exported): union of `CoreDataTableFieldHeader<T>` and `CoreDataTableSyntheticHeader`. It is the type of one column.
- `CoreDataTableFieldHeader<T>` (not exported): a column that reads a field off the row.
  - `key` is typed `Extract<keyof T, string>`, so it must be one of the row type's own keys.
  - Fields: `title`, `key`, and the optional `width`, `fixed`, `minWidth`, `maxWidth`.
- `CoreDataTableSyntheticHeader` (not exported): a column that reads no field, such as an actions cell or a computed badge. Its content comes from the matching `item.<key>` slot.
  - `key` is any `string`, and `synthetic: true` is required.
  - Fields: `title`, `key`, `synthetic`, and the same optional layout fields.
- Optional layout fields, identical on both shapes:
  - `width`, `minWidth` and `maxWidth` accept `string | number`.
  - `fixed?: 'start'` pins the column to the start edge while the rest scrolls sideways. Vuetify gives it a background and a sticky position.

## Relationships
No dependency-graph neighbors. The file has no imports. The doc comments name `DataTable` as the consumer, and Vuetify as the source of the `fixed` styling.

## Notes
- The field-key constraint exists to catch typos. A column naming a field the row lacks renders the empty glyph in every row without any error. The doc comment cites a `key: 'total'` on `Order` (which has `totalItems`, `totalQuantity` and `totalPrice`) that shipped this way, with a visual baseline recording the em dashes as expected output.
- `synthetic` is required rather than inferred, so naming a key the row does not have is only possible by opting in. A typo therefore cannot match the synthetic shape by accident.
- The layout fields are duplicated across the two interfaces rather than shared through a base type.

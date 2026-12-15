---
source: src/ui/organisms/data-table-headers.ts
source_sha256: 1ab77534a2596bfac7641ce7b5d81e5e1b2d20497dbf30b2b1b6b6a72d9a4441
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:33:48.912958+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/data-table-headers.ts

## Purpose
Defines the column definition type that the `DataTable` component takes. It lives in its own module because the column type is a union, and `<script setup>` accepts an exported `interface` but not an exported `type`. The file exists to make column keys type-safe: a column that names a field the row doesn't have is rejected at compile time, not silently rendered as empty cells.

## Key elements
- `CoreDataTableHeader<T>` (exported): union of the two header shapes below. `T` is the row type.
- `CoreDataTableFieldHeader<T>` (not exported): a column that reads a field off the row. `key` is `Extract<keyof T, string>`, so it must be one of the row type's own string keys.
- `CoreDataTableSyntheticHeader` (not exported): a column that reads no row field, such as an actions cell or a computed badge. `key` is any `string`, and `synthetic: true` is required. Its content comes from the matching `item.<key>` slot.
- Both shapes share the same fields:
  - `title`: the column title.
  - `width`: optional `string | number`.
  - `minWidth`: optional `string | number`.
  - `maxWidth`: optional `string | number`.
  - `fixed`: optional, only `'start'`. It pins the column to the start edge while the rest scrolls sideways, and Vuetify gives it a background and a sticky position.

## Relationships
No graph neighbors. The file has no imports and exports only a type. `DataTable` is named in the docs as the consumer, but no link to it appears in the dependency graph.

## Notes
- `synthetic` is required, not inferred. The only way to name a key the row lacks is to declare `synthetic: true`, so a typo can't match that shape by accident.
- The doc comment explains why: an `Order` row has `totalItems`, `totalQuantity` and `totalPrice` but no `total`. A column with `key: 'total'` shipped anyway, rendered em dashes in every row, and a visual baseline recorded those dashes as expected output.
- The optional sizing and pinning properties are duplicated across both interfaces rather than shared through a base type.

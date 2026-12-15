---
source: src/ui/organisms/DataTable.vue
source_sha256: 6c2d66737b43810a9273c5aee612dfa49955a344cb03755081dec9e256cb58ca
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T11:32:04.628973+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DataTable.vue

## Purpose
A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It converts the app's `CoreDataTableHeader<T>` definitions into Vuetify headers and forwards the `header.*` and `item.*` slots that callers provide. It swaps in the accessible `TableLoadingBar` and adds two opt-in behaviours: single-row selection and sorting. Pagination is not handled here. The footer is always hidden and all items are shown (`items-per-page="-1"`).

## Key elements
- **Props**:
  - `headers`, `items` and `caption` are required.
  - `itemValue` defaults to `'id'`.
  - `loading`, `loadingText` and `noDataText` are optional. When unset, Vuetify's localised defaults apply.
  - `rowTest` is the `data-test` value put on every row. It defaults to `list-row`, and a page showing two tables can override it.
  - `serverSortKeys` switches sorting to server mode (see Notes).
- **`modelValue`** (`defineModel`): the selected row's `itemValue`.
- **`sortBy`** (`defineModel('sortBy')`): Vuetify's `{ key, order }[]`, passed through via `v-model:sort-by`.
- **`isSelectable` / `isSortable`**: computed from whether `onUpdate:modelValue` or `onUpdate:sortBy` appears in the component's vnode props.
- **`customHeaders`**: the headers for which the caller supplied a `header.<key>` slot.
- **`vuetifyHeaders`**: maps the app headers to Vuetify's shape. It copies title, key, width, fixed, minWidth and maxWidth, and computes `sortable`.
- **`getValue`**: reads an arbitrary key off a row.
- **`select`**: writes the row's `itemValue` to `modelValue`, but only when selectable.
- **`rowProps`**: gives each row its `data-test`. When selectable it also adds `tabindex=0`, `aria-selected`, a `bg-surface-variant` class on the selected row, and Enter/Space key handling.
- **`handleRowClick`**: calls `select` on a row click.
- **Template**:
  - A `div role="region"` carries `aria-label` (from `caption`) and `aria-busy`.
  - The `loader` slot renders `TableLoadingBar`.
  - `header.*` slots are forwarded only for `customHeaders`.
  - Every `item.*` slot is forwarded. Its default content is the cell value, or `EMPTY_VALUE` when null or undefined.

## Relationships
- The dependency graph lists no neighbors for this file, so there are no graph-level interactions to report.
- In the source it wraps Vuetify's `v-data-table`, which is not imported explicitly.

## Notes
- Selection and sorting are detected from bound `update:*` listeners on the vnode, not from the model's value.
  - Selection reads the vnode because Vue keeps listeners for declared emits out of `$attrs`, so a `useAttrs()` check never saw them.
  - With no `v-model`, rows are not clickable, focusable or highlighted.
- Sorting is off unless `v-model:sort-by` is bound.
  - A header whose definition has a `synthetic` key is never sortable.
  - With `serverSortKeys`, only the listed columns are sortable. Each gets a `sort: () => 0` comparator, so Vuetify does not reorder rows locally. The caller re-fetches on the `sort-by` update.
  - Without `serverSortKeys`, sorting is client-side.
- Keydown selection only fires when the event target is the row itself, so keys pressed inside row controls (buttons, inline fields) are ignored.
- `fixed-header` is set so Vuetify does not dim header cells while loading (WCAG 1.4.3). The table has no height, so the header never actually sticks.
- `mobile-breakpoint="sm"` is needed for the stacked card-per-row layout, because Vuetify's `mobile` defaults to `false`.
- `header.*` slots are forwarded only when provided. Forwarding them all would remove Vuetify's default header, including the sort icon, on every table.

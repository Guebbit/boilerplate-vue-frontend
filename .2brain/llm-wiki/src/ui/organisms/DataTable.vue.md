---
source: src/ui/organisms/DataTable.vue
source_sha256: 6c2d66737b43810a9273c5aee612dfa49955a344cb03755081dec9e256cb58ca
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T08:34:34.567140+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DataTable.vue

## Purpose
A generic (`T extends object`) thin wrapper over Vuetify's `v-data-table`. It translates the app's `CoreDataTableHeader<T>` definitions into Vuetify headers, forwards the `header.*` and `item.*` slots the caller provides, and swaps in the accessible `TableLoadingBar`. It adds two opt-in behaviours, single-row selection and sorting. Each is enabled only when the parent has bound the matching `v-model` listener.

## Key elements
- **Props**: `headers`, `items` and `caption` (required), plus `itemValue` (default `'id'`), `loading`, `loadingText`, `noDataText`, `rowTest` (default `'list-row'`) and `serverSortKeys`.
- **`modelValue`** (`defineModel`): the selected row's `itemValue`.
- **`sortBy`** (`defineModel('sortBy')`): Vuetify's `{ key, order }[]` sort state, passed through via `v-model:sort-by`.
- **`isSelectable` / `isSortable`**: computed from whether `onUpdate:modelValue` / `onUpdate:sortBy` appears in the component's vnode props.
- **`customHeaders`**: headers for which the caller supplied a `header.<key>` slot.
- **`vuetifyHeaders`**: maps each header to `title`, `key`, `width`, `fixed`, `minWidth`, `maxWidth` and `sortable`. When `serverSortKeys` is set, it also adds a `sort: () => 0` comparator.
- **`getValue(item, key)`**: reads an arbitrary property off a row.
- **`select(item)`**: writes the row's `itemValue` to `modelValue`, but only if selectable.
- **`rowProps`**: per-row attributes. It always sets `data-test`. When selectable, it also adds `tabindex=0`, `aria-selected`, a `bg-surface-variant` class on the selected row, and an Enter/Space keydown handler.
- **`handleRowClick`**: calls `select` for the clicked row.
- **Template**: a `role="region"` wrapper with `aria-label=caption` and `aria-busy` while loading, around `v-data-table`. The `#loader` slot renders `TableLoadingBar`. Each `item.<key>` slot is forwarded with `item`, `value` and `column`. Each `header.<key>` slot is forwarded with `column`, but only if the caller provided it.

## Relationships
- No graph neighbors are listed for this file, so no dependency-graph interactions are documented here.

## Notes
- Selection and sorting are detected from the bound `update:*` listener on the vnode, not from the model's value. `useAttrs()` can't be used because Vue keeps listeners for declared emits out of `$attrs`.
- Sorting is client-side by default. `serverSortKeys` makes it server-side: only the listed columns are sortable, and the `() => 0` comparator keeps rows unreordered so the caller re-fetches on the `sort-by` update.
- Headers with a `synthetic` property are never sortable.
- Pagination is not handled here. The table shows all items (`items-per-page="-1"`) and hides the footer, because paging is server-side in the callers.
- `rowTest` exists so that a page with two tables (e.g. `inventory`) can tell their rows apart in specs.
- `fixed-header` is set to avoid Vuetify dimming header cells while loading (WCAG 1.4.3). The table has no height, so the header never actually sticks.
- `mobile-breakpoint="sm"` is what triggers Vuetify's stacked mobile layout, since its `mobile` prop defaults to `false`.
- `loadingText` and `noDataText` have no component defaults, so Vuetify's localised strings apply when they are unset.
- Row keydown is ignored when the event target is not the row itself, so keys pressed inside row controls are not treated as selection.

---
source: src/ui/organisms/DataTable.vue
source_sha256: 199f843430eeb28c035f8ba58eee3e451d5a4250ec561c463a11ce381535c247
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:13:20.004453+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DataTable.vue

## Purpose
A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It translates the app's `CoreDataTableHeader<T>` shape into Vuetify headers and forwards only the `header.*` and `item.*` slots the caller provides. It swaps in the accessible `TableLoadingBar`. It also adds two opt-in behaviours, single-row selection and sorting, plus a screen-reader results count.

## Key elements
- **Props**: `headers`, `items`, and `caption`, which is required and becomes the region's `aria-label`. The optional props are:
  - `itemValue` (default `'id'`).
  - `loading`, `loadingText` and `noDataText` (these override Vuetify's own texts).
  - `rowTest` (the `data-test` on every row, default `'list-row'`).
  - `serverSortKeys`.
  - `total`.
- **`v-model` (`modelValue`)**: holds the selected row's `itemValue`.
- **`v-model:sort-by` (`sortBy`)**: Vuetify's `{ key, order }[]` sort state, passed straight to `v-data-table`.
- **`isSelectable` / `isSortable`**: computed from whether the `onUpdate:modelValue` or `onUpdate:sortBy` listener is present in the component's own vnode props.
- **`customHeaders`**: the headers for which the caller supplied a `header.<key>` slot.
- **`vuetifyHeaders`**: maps each header to title, key, width, `fixed`, min/max width and `sortable`. When `serverSortKeys` is set, it also adds `sort: () => 0`.
- **`getValue`, `select`**: `getValue` reads an arbitrary key off a row. `select` writes the row's `itemValue` into the model, but only when the table is selectable.
- **`rowProps`**: gives each row a `data-test` attribute. A selectable row also gets `tabindex=0`, `aria-selected`, a `bg-surface-variant` class when selected, and an Enter/Space keydown handler.
- **`handleRowClick`**: selects the clicked row.
- **Template**: a `role="status"` `sr-only` paragraph shows `t('generic.results-count', total)` when `total` is defined, and is empty while loading. Below it, a `div role="region"` carries `$attrs`, `aria-label` and `aria-busy`, and wraps the `v-data-table`. The `v-data-table` uses `fixed-header`, `items-per-page="-1"`, `hide-default-footer` and `mobile-breakpoint="sm"`. It uses `TableLoadingBar` in its `#loader` slot. It forwards `header.*` slots for `customHeaders`.

## Relationships
- Imports `EMPTY_VALUE` from `@/infrastructure/utils/formatters.ts`.
- Renders `@/ui/molecules/TableLoadingBar.vue` in the loader slot.
- Takes the `CoreDataTableHeader` type from `@/ui/organisms/data-table-headers.ts`.
- Uses `vue-i18n` for the results-count text.
- Wraps Vuetify's `v-data-table`.

## Notes
- Selection and sorting are enabled by whether a listener is bound, not by the model's value. The listener is read from `getCurrentInstance()?.vnode.props` rather than `useAttrs()`. Vue keeps listeners for declared emits out of `$attrs`, so an attrs check would always be false.
- Sorting is client-side by default. With `serverSortKeys`, only those columns are sortable and local reordering is disabled, so the caller must re-fetch on `sortBy` changes.
- Columns with a `synthetic` property are never sortable.
- `inheritAttrs` is `false` because there are two root nodes (the status line and the region). Caller attributes land on the region.
- Pagination is server-side, so the footer is always hidden and every item is rendered.
- The results line sits outside the `aria-busy` region, because that region holds back its own announcements.

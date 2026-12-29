---
source: src/ui/organisms/DataTable.vue
source_sha256: d71d4a1c8bfe0d6397deb7a4e0a7f4ed08ff823c216b7e06db5d65ff515a2467
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T06:14:45.509663+00:00
model: claude-code:claude-sonnet-5-5
---

# src/ui/organisms/DataTable.vue

## Purpose
A generic (`T extends object`) wrapper around Vuetify's `v-data-table`. It converts the app's `CoreDataTableHeader<T>` definitions into Vuetify headers, forwards the slots the caller provides, and replaces the loading bar with the accessible `TableLoadingBar`. It adds two opt-in behaviours, single-row selection and sorting. It also announces the result count to screen readers.

## Key elements
- **Props**:
  - `headers`, `items` and `caption` are required. `caption` becomes the `aria-label` of the wrapping region.
  - `itemValue` defaults to `'id'`.
  - `loading`, `loadingText` and `noDataText` are optional. The text props override Vuetify's localised defaults.
  - `rowTest` defaults to `'list-row'` and is set as `data-test` on every row. It lets a page with two tables tell them apart.
  - `serverSortKeys` turns sorting into a server sort.
  - `total` is the number of results across all pages.
- **`modelValue`** (`defineModel`): the selected row's `itemValue`.
- **`sortBy`** (`defineModel('sortBy')`): Vuetify's `{ key, order }[]` sort state, bound with `v-model:sort-by`.
- **`isSelectable` / `isSortable`**: computed from whether the parent actually bound `onUpdate:modelValue` or `onUpdate:sortBy` on the component's vnode props. They don't depend on the model's value.
- **`customHeaders`**: the headers for which the caller provided a `header.<key>` slot.
- **`vuetifyHeaders`**: maps each header to Vuetify's shape (`title`, `key`, `width`, `fixed`, `minWidth`, `maxWidth`, `sortable`). `sortable` is true only when the table is sortable, the column isn't `synthetic`, and the key is in `serverSortKeys` if that prop is set. With `serverSortKeys`, each column also gets `sort: () => 0`, so Vuetify doesn't reorder the rows it holds.
- **`rowProps`**: returns a `bg-surface-variant` class for the selected row, plus `data-test`. When the table is selectable it also adds `tabindex=0`, `aria-selected`, and an Enter/Space keydown handler.
- **`handleRowClick`** and **`select`**: write the clicked or activated row's `itemValue` into `modelValue`. They do nothing when the table isn't selectable.
- **Template**:
  - An optional `role="status"` `sr-only` paragraph shows `t('generic.results-count', total)`. It is empty while loading.
  - A `role="region"` div carries `$attrs`, `aria-label` and `aria-busy`.
  - Inside it, `v-data-table` is configured with `fixed-header`, `items-per-page="-1"`, `hide-default-footer` and `mobile-breakpoint="sm"`.
  - The `#loader` slot renders `TableLoadingBar`.
  - `header.*` slots are forwarded only for `customHeaders`.

## Relationships
- Uses `TableLoadingBar` (`@/ui/molecules/TableLoadingBar.vue`) as the loader.
- Imports the `CoreDataTableHeader` type from `@/ui/organisms/data-table-headers.ts`.
- Imports `EMPTY_VALUE` from `@/infrastructure/utils/formatters.ts`.
- Uses `vue-i18n` for the results-count message (`generic.results-count`).
- No other graph neighbours are listed.

## Notes
- `inheritAttrs` is `false` because there are two root nodes, the status line and the region. Caller attributes go on the region only.
- Selection and sorting are detected from the vnode props, not `useAttrs()`. Vue keeps listeners for declared emits out of `$attrs`, so an attrs check would always be false.
- Pagination is server-side for real callers and the footer is always hidden. Sorting is therefore off unless the caller binds `v-model:sort-by`. Otherwise a header would only reorder the single page the table holds.
- `synthetic` columns are never sortable, so no inert sort control is rendered.
- `fixed-header` is set to stop Vuetify dimming header cells while loading (WCAG 1.4.3). The table has no height, so the header never actually sticks.
- The results line sits outside the `aria-busy` region, which holds back its own announcements. It is empty while loading, so an unchanged count is still announced after the next search.

---
source: tests/unit/ui/data-table.spec.ts
source_sha256: 5e3062f3d585697718f3c7c2ba3a4a3fb10dbb69817d834c4d23663d68595fe1
context_sha256: b5a646282845c91c8a6fd5aca21e1755b508a8135fd65614a472e8f61ffceac7
generated_at: 2026-12-15T05:40:37.313549+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/data-table.spec.ts

## Purpose
Unit tests for `DataTable.vue` (`src/ui/organisms/DataTable.vue`). They pin the accessible surface that list pages rely on without checking it themselves: the table has a name, headers are not focusable sort controls unless a caller bound a sort model, and selectable rows are reachable by keyboard.

## Key elements
- **`headers`, `items`, `Row`**: fixtures. Headers are one data column (`name`) and one synthetic `actions` column. Rows are `a`/Alpha and `b`/Beta.
- **`selectable`**: an `onUpdate:modelValue` listener. Passing it as an attr tells the table it is selectable.
- **`sortBound`**: an `onUpdate:sortBy` listener. Passing it tells the table a caller bound a sort model.
- **`mountTable(props, attrs)`**: mounts `DataTable` with the default headers, items and `caption: 'Things'`, plus the `vuetify` and `i18n` plugins. It casts `headers` to `CoreDataTableHeader<object>[]` because the generic component's mount signature only accepts `object`.
- **Test groups:**
  - **Name and busy flag**: the `role=region` element gets `aria-label` from the caption. `aria-busy="true"` appears only while `loading`.
  - **Headers**:
    - With no sort binding, every `th` is non-sortable and has no `tabindex`.
    - With a sort binding, field columns become sortable (`tabindex=0`) and synthetic columns stay inert.
    - With no rows, the loading and no-data text come from Vuetify's own translator (`$vuetify.dataIterator.loadingText`, `$vuetify.noDataText`). The old hard-coded English strings are asserted absent.
  - **Server sort**:
    - Only the columns in `serverSortKeys` are sortable.
    - Rows keep the order the server gave them.
    - Without `serverSortKeys`, rows are sorted client-side.
  - **Keyboard selection**:
    - Without a `v-model` listener, rows have no `tabindex` or `aria-selected`.
    - With one, Enter and Space on a row emit `update:modelValue` with the row id.
    - A key pressed inside a control in the row (a button in the `item.actions` slot) is ignored.
    - The row matching `modelValue` gets `aria-selected="true"`.
  - **Header options and loading**: `fixed: 'start'` puts the `v-data-table-column--fixed` class on both `th` and `td`. A loading table has the `v-table--fixed-header` class.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts`. It is used once, after mounting with `modelValue: 'b'`, to wait for the selected-row state to render before asserting `aria-selected`.

## Notes
- Sortability and selectability are read from the presence of the `onUpdate:sortBy` and `onUpdate:modelValue` listeners, not just from props. This is why `sortBound` and `selectable` are passed as attrs.
- The locale test switches `vuetify.locale.current` to Italian, because Vuetify's English no-data text equals the old default. An `afterEach` resets it to `en`.
- Rows are located with `[data-test=list-row]`.
- The inner-control keydown test mounts `DataTable` directly instead of using `mountTable`, because it needs a slot.

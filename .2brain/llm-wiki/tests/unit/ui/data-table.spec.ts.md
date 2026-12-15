---
source: tests/unit/ui/data-table.spec.ts
source_sha256: 5e3062f3d585697718f3c7c2ba3a4a3fb10dbb69817d834c4d23663d68595fe1
context_sha256: b5a646282845c91c8a6fd5aca21e1755b508a8135fd65614a472e8f61ffceac7
generated_at: 2026-12-14T12:42:40.059870+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/data-table.spec.ts

## Purpose
Unit tests for `DataTable.vue`, the shared table organism used by list pages. They pin down the accessible behavior views rely on without re-checking it themselves: the table has a name, headers are not sortable unless a caller bound a sort model, and selectable rows are keyboard reachable.

## Key elements
- **`mountTable(props, attributes)`**: helper that mounts `DataTable` with default `headers`, `items` and `caption: 'Things'`, plus the Vuetify and i18n plugins. Props and attrs can be overridden. It casts `headers` to `CoreDataTableHeader<object>[]` because the generic component's mount signature only accepts `object`.
- **Fixtures**:
  - `headers`: a `name` data column and a synthetic `actions` column.
  - `items`: two rows, Alpha (`a`) and Beta (`b`).
  - `selectable`: the `onUpdate:modelValue` listener, which is how the table detects selectability.
  - `sortBound`: the `onUpdate:sortBy` listener, which is how the table detects sortability.
- **Test groups**:
  - *Name and busy flag*:
    - The `[role=region]` element gets `aria-label` from the caption.
    - `aria-busy` is absent normally and `'true'` while loading.
  - *Headers*:
    - Headers are inert (no sortable class, no `tabindex`) without a bound sort listener.
    - Once a caller opts in, field columns become sortable with `tabindex="0"`, and synthetic columns stay inert.
    - With no rows, the loading and no-data texts come from Vuetify's own translator (`$vuetify.dataIterator.loadingText`, `$vuetify.noDataText`), not hard-coded English. The no-data test switches to the `it` locale.
  - *Server sort*:
    - With `serverSortKeys`, only the listed columns are sortable.
    - The rows are not reordered, because the server already did that.
    - Without `serverSortKeys`, sorting is client-side.
  - *Keyboard selection*:
    - Without a `v-model`, rows have no `tabindex` or `aria-selected`.
    - With one, rows get `tabindex="0"` and `aria-selected`.
    - Enter and Space on a row emit `update:modelValue` with the row id.
    - A key pressed inside a control in the row (the `item.actions` slot button) is ignored.
    - The row matching `modelValue` gets `aria-selected="true"`.
  - *Header options and loading*:
    - A header with `fixed: 'start'` renders the `v-data-table-column--fixed` class on both `th` and `td`.
    - The table uses `v-table--fixed-header`, so the header stays legible while loading.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts`. It is used in the "marks the selected row" test to wait for a render after mounting with `modelValue: 'b'`.

## Notes
- Sortability and selectability are inferred from the presence of `onUpdate:sortBy` and `onUpdate:modelValue` listeners, not from props alone. Tests that need them pass the listeners as `attrs`.
- The locale test resets `vuetify.locale.current.value` to `'en'` in `afterEach`, so the Italian locale does not leak into other tests.
- Rows are located with `[data-test=list-row]`.

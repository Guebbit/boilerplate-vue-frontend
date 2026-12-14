---
source: tests/unit/ui/data-table.spec.ts
generated_at: 2026-12-14T09:26:31.334494+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/data-table.spec.ts

## Purpose
Unit tests for `DataTable.vue` (`src/ui/organisms/DataTable.vue`), covering the accessible behavior that list pages rely on without re-checking it: the table has a name, headers are not sortable unless a caller opted in, and selectable rows are keyboard-reachable.

## Key elements
- `Row`, `headers`, `items` — fixtures: a `name` data column plus a synthetic `actions` column, and two rows (`a`/Alpha, `b`/Beta).
- `selectable` — `{ 'onUpdate:modelValue': () => {} }`. Passing this listener is how the table detects that selection is bound.
- `sortBound` — `{ 'onUpdate:sortBy': () => {} }`. Passing this listener is how the table detects that sorting is bound.
- `mountTable(props, attributes)` — mounts `DataTable` with default headers, items and `caption: 'Things'`, using the `vuetify` and `i18n` plugins. It casts headers to `CoreDataTableHeader<object>[]` because the generic component's mount signature only accepts `object`.
- Test groups:
  - **Name and busy flag**: the `role=region` element gets `aria-label` from `caption`. `aria-busy` is `"true"` only while `loading`.
  - **Headers**:
    - Headers are inert (no sortable class, no `tabindex`) without a sort listener.
    - With one, field columns become sortable (`tabindex="0"`) and synthetic columns stay inert.
    - With no rows, loading and no-data text come from Vuetify's translator. The no-data case is checked under the `it` locale, and the locale is reset to `en` in `afterEach`.
  - **Server sort**:
    - Only the columns listed in `serverSortKeys` are sortable.
    - Rows are not reordered when `serverSortKeys` is given.
    - Without `serverSortKeys`, sorting is client-side.
  - **Keyboard selection**:
    - Without a `v-model` listener, rows have no `tabindex` or `aria-selected`.
    - With one, rows get `tabindex="0"`, and Enter or Space emits `update:modelValue` with the row id.
    - Keys pressed inside a control in a row, such as a button in the `item.actions` slot, are ignored.
    - `aria-selected` is `"true"` on the row matching `modelValue`.
  - **Header options and loading**: a `fixed: 'start'` header puts the fixed-column class on its `th` and `td`. The table uses the `v-table--fixed-header` class while loading.

## Relationships
- Imports `nextRenderTick` from `tests/support/unit/mounted-vm.ts` and awaits it after mounting with `modelValue: 'b'`, before asserting the selected row's `aria-selected`.
- Also depends on `DataTable.vue`, the `CoreDataTableHeader` type, `@/ui/vuetify`, and `@/i18n`; these are not among its listed graph neighbors.

## Notes
- Sortability and selectability are inferred from the presence of `onUpdate:sortBy` and `onUpdate:modelValue` listeners, so tests must pass them via `attrs`, not only as props.
- Tests read Vuetify's own text through `vuetify.locale.t(...)` rather than hard-coding copy. They also assert that the old hard-coded defaults ("Loading...", "No data available") are gone.
- Rows are located with `[data-test=list-row]`.
- The inner-control keydown test mounts `DataTable` directly instead of through `mountTable`, because it needs a slot.

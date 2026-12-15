---
source: tests/unit/ui/record-aside-card.spec.ts
generated_at: 2026-12-14T12:45:28.712637+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/record-aside-card.spec.ts

## Purpose
Vitest unit spec for `RecordAsideCard.vue`, the summary card shown beside a detail or edit page. The component holds no record logic, so the tests check structure only: the root element, the title tile, field rows, a row's test hook, and the slots.

## Key elements
- `ROWS`: three `DetailFieldRow` fixtures (`Created`, `Id`, `Updated`). The middle row has the `Hash` icon from `lucide-vue-next` and the test hook `row-id`. The last row has a `null` value.
- `mountCard(fields?, slots = {})`: mounts `RecordAsideCard` with the props `title: 'Ada'`, `description: 'Admin'`, `accent: 'secondary'` and the given `fields` and `slots`. It installs the `vuetify` plugin.
- Test cases:
  - The root is an `<aside>` containing the title and description text.
  - One field per row renders in order, with the label text. Fields are selected with `aside > .grid-cols-term:not(.v-card)`.
  - A row's `test` value becomes a `data-test` attribute on its field, and the field contains the row's value.
  - The `icon` slot replaces the default tile icon.
  - Default-slot content renders after the rows. The test compares `indexOf` positions in the HTML.
  - An empty `fields` array renders zero field elements.

## Relationships
- This spec has no graph neighbors, so no other indexed files depend on it or are linked to it in the dependency graph.
- It is self-contained: the component under test (`RecordAsideCard.vue`), the `vuetify` plugin and the `DetailFieldRow` type are imported through path aliases, but none of them are graph neighbors.

## Notes
- Field rows are found through the layout class `.grid-cols-term`, excluding `.v-card`, because the card itself also carries that class. Changing the component's layout classes will break these selectors.
- The `Updated` row has a `null` value, but no test asserts how a `null` value is rendered.

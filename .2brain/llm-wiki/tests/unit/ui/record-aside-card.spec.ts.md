---
source: tests/unit/ui/record-aside-card.spec.ts
source_sha256: df248851ac25536fd51175fb8a3b12f86a61babe5100c0fbcd48f45a2b24a8a6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:29:14.943767+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/record-aside-card.spec.ts

## Purpose
Vitest unit spec for `RecordAsideCard.vue`, the summary card shown beside a detail or edit page. The card holds no record logic, so the tests assert structure only: the `<aside>` root, title and description, one field per row in order, a row's test hook, the icon slot, and the default slot after the rows.

## Key elements
- `ROWS` — fixture of three `DetailFieldRow` entries (`Created`, `Id`, `Updated`). The middle one has a `Hash` icon from `lucide-vue-next` and `test: 'row-id'`. The last has a `null` value.
- `mountCard(fields?, slots?)` — helper that mounts `RecordAsideCard` with `title: 'Ada'`, `description: 'Admin'`, `accent: 'secondary'`, the given `fields` and slots, and the shared `vuetify` plugin.
- `describe('RecordAsideCard')` — six tests:
  - The root is an `<aside>` containing the title and description.
  - There is one field per row, in order, each containing its label text.
  - A row's `test` hook appears as `data-test=row-id` on its field and the field contains `abc`.
  - The `icon` slot content renders (`data-test=custom-icon`).
  - Default-slot content appears in the HTML after the `Updated` row.
  - An empty `fields` array produces zero field elements.

## Relationships
None of the file's graph neighbors are listed, so there are no tracked dependency-graph interactions. It is a standalone spec that mounts the component under test using `mount` from `@vue/test-utils` and the `Hash` icon from `lucide-vue-next`.

## Notes
- Field elements are selected with `aside > .grid-cols-term:not(.v-card)`. The `:not(.v-card)` excludes the title card, which also carries the `grid-cols-term` class. The tests depend on this class and the DOM nesting.
- The default-slot ordering test compares `indexOf` positions in the rendered HTML string, not DOM structure.

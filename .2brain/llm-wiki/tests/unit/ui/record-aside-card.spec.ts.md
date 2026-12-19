---
source: tests/unit/ui/record-aside-card.spec.ts
source_sha256: df248851ac25536fd51175fb8a3b12f86a61babe5100c0fbcd48f45a2b24a8a6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:48:07.141163+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/ui/record-aside-card.spec.ts

## Purpose
Vitest unit spec for `RecordAsideCard.vue` (`src/ui/organisms/RecordAsideCard.vue`), the summary card shown beside a detail or edit page. The card holds no record logic, so the tests check structure only: root element, title tile, row rendering and order, test hooks, and slots.

## Key elements
- `ROWS`: fixture of three `DetailFieldRow` entries (`Created`, `Id`, `Updated`). The `Id` row has an icon (`Hash` from `lucide-vue-next`) and a `test: 'row-id'` hook. The `Updated` row has a `null` value.
- `mountCard(fields?, slots = {})`: helper that mounts the card with the props `title: 'Ada'`, `description: 'Admin'`, `accent: 'secondary'` and the given `fields` and `slots`. It installs the `vuetify` plugin.
- Test cases in `describe('RecordAsideCard')`:
  - The root is an `<aside>` and contains the title and description text.
  - One field renders per row, in order, with the label text. Fields are selected with `aside > .grid-cols-term:not(.v-card)`.
  - A row's `test` value becomes a `data-test` attribute on its field, and the field contains the row value (`abc`).
  - The `icon` slot replaces the default tile icon.
  - Default-slot content renders after the rows. The test checks that `Updated` appears before the slot's HTML.
  - An empty `fields` array renders no field elements.

## Relationships
- The dependency graph lists no neighbors for this file.
- It imports the component under test, the `DetailFieldRow` type and the shared Vuetify instance through the `@/ui` alias. None of these appear as graph neighbors.

## Notes
- The field selector relies on the CSS class `grid-cols-term`. It excludes `.v-card`, which suggests the title tile also carries that class. Renaming the class would break the row-count tests.
- `mountCard()` is called with no `fields` for the title and icon-slot tests, so `fields` is optional.

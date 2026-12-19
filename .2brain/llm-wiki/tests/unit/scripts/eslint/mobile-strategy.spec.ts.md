---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
generated_at: 2026-12-19T06:44:12.740288+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule. The rule reports a dialog, a data table or a plain table that lacks its phone strategy. It inspects the template, so every case is parsed as a `.vue` source through `vue-eslint-parser`.

## Key elements
- **Vitest–RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to Vitest's `describe` and `it`, because Vitest has no globals.
- **`tester`**: an ESLint `RuleTester` configured with `vue-eslint-parser`, using `@typescript-eslint/parser` for script blocks (`ecmaVersion: 'latest'`, `sourceType: 'module'`).
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: runs the valid and invalid cases. The rule is cast with `as never` to get past typing.
- **Valid cases**:
  - `<v-dialog>` with `:fullscreen` bound, or with a bare `fullscreen`.
  - `<v-table v-focusable-scroll="t('x')">`.
  - `<v-data-table-server>` in a file named `DataTable.vue` under `src/ui/organisms/`, the wrapper and the one allowed place for a Vuetify data table.
  - `<v-card>`, which the rule doesn't cover.
- **Invalid cases** (by `messageId`):
  - `dialogNotFullscreen`: `<v-dialog max-width="420">`.
  - `tableOutsideDataTable`: `<v-data-table>` in a module view file (`src/modules/…/views/List.vue` in the test).
  - `scrollWithoutName`: `<v-table v-focusable-scroll>` with no value.
  - `scrollWithoutName`: `<v-table>` with no directive.

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts`. That is the only rule under test, and the spec checks its `messageId`s and filename-dependent behavior.

## Notes
- Whether a data table is allowed depends on the filename. Only the `src/ui/organisms/DataTable.vue` path is exempt. Other `.vue` paths, such as a module view, report `tableOutsideDataTable`.
- Tests assert on `messageId`s only, not on message text.
- The file paths used in the cases are test fixtures passed as `filename`. They are not read from disk.

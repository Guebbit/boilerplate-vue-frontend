---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
generated_at: 2026-12-14T09:21:01.414842+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule in `scripts/eslint/mobile-strategy.ts`. The rule reports dialogs, data tables and plain tables that lack their phone strategy. Because the rule reads the template, every case runs through `vue-eslint-parser` on `.vue` sources.

## Key elements
- **RuleTester setup**: `RuleTester.describe` and `RuleTester.it` are assigned from vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser`. Its `parserOptions` use `@typescript-eslint/parser`, `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: runs the valid and invalid cases. The rule is cast to `never` to get past RuleTester's typing.
- **Valid cases**:
  - `<v-dialog>` with `:fullscreen="fullscreen"` or with a bare `fullscreen`.
  - `<v-table v-focusable-scroll="t('x')">`.
  - `<v-data-table-server>` in a file named `src/ui/organisms/DataTable.vue`.
  - A plain `<v-card>`.
- **Invalid cases** and their message IDs:
  - `<v-dialog max-width="420">` gives `dialogNotFullscreen`.
  - `<v-data-table>` in a module view file (`src/modules/x/views/List.vue`) gives `tableOutsideDataTable`.
  - `<v-table v-focusable-scroll>` with no value gives `scrollWithoutName`.
  - `<v-table>` with no directive gives `scrollWithoutName`.

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts` and tests it. The message IDs asserted here (`dialogNotFullscreen`, `tableOutsideDataTable`, `scrollWithoutName`) must match the ones that rule defines.

## Notes
- The filename matters. A Vuetify data table is allowed only in the `src/ui/organisms/DataTable.vue` wrapper, and the same tag in a module view is reported.
- `v-focusable-scroll` must carry a name value. A bare directive and a missing directive both produce `scrollWithoutName`.

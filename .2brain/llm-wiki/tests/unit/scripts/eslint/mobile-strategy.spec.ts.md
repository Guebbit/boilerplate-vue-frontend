---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
generated_at: 2026-12-15T05:39:12.551966+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule (`scripts/eslint/mobile-strategy`). The rule reports dialogs, data tables and plain tables that lack a phone strategy. Because it inspects the template, every case runs through `vue-eslint-parser` on `.vue` filenames.

## Key elements
- **RuleTester setup**: `RuleTester.describe` and `RuleTester.it` are assigned to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser`. `@typescript-eslint/parser` handles the script block, with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: runs the valid and invalid cases. The `as never` cast bypasses the rule's type.
- **Valid cases**:
  - `v-dialog` with a bound `:fullscreen` or a bare `fullscreen`.
  - `v-table` with `v-focusable-scroll="t('x')"`, which has a name.
  - `v-data-table-server` in a file named `DataTable.vue` under `src/ui/organisms/`, the wrapper.
  - An unrelated `v-card`.
- **Invalid cases** and their message IDs:
  - `v-dialog max-width="420"` gives `dialogNotFullscreen`.
  - `v-data-table` in a view file (`src/modules/x/views/List.vue`) gives `tableOutsideDataTable`.
  - `v-table v-focusable-scroll` with no value gives `scrollWithoutName`.
  - A bare `v-table` also gives `scrollWithoutName`.

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts`, the rule under test. The message IDs above are the ones that rule must emit.

## Notes
- The `src/ui/organisms/DataTable.vue` wrapper is the only place a Vuetify data table is allowed. The same data table in any other file reports `tableOutsideDataTable`.
- A `v-table` needs `v-focusable-scroll` with a name value. A missing directive and a directive with no value both report `scrollWithoutName`.
- The file paths in the test cases are test fixtures, not real files, so the tests never read them.

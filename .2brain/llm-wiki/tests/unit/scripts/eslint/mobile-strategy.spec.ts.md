---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
generated_at: 2026-12-14T12:37:11.466308+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule. The rule reports a dialog, a data table or a plain table that lacks its phone strategy. The rule reads the template, so every case runs through `vue-eslint-parser` on `.vue` filenames.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for its runner on those statics.
- **`tester`**: a `RuleTester` configured with `vueParser` as the parser. `@typescript-eslint/parser` is the inner script parser, with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: runs the rule against the cases below. The `as never` cast bypasses the rule's type against RuleTester's expected type.
- **Valid cases**:
  - `<v-dialog>` with a bound `:fullscreen` or a bare `fullscreen`.
  - `<v-table v-focusable-scroll="t('x')">`, which has a named scroll directive.
  - `<v-data-table-server>` in a file whose path ends in `ui/organisms/DataTable.vue`, the wrapper where a Vuetify data table may be rendered.
  - A plain `<v-card>`.
- **Invalid cases**, by `messageId`:
  - `dialogNotFullscreen`: `<v-dialog max-width="420">` with no `fullscreen`.
  - `tableOutsideDataTable`: `<v-data-table>` in a view file under a `modules/` path (not the wrapper).
  - `scrollWithoutName`: `<v-table v-focusable-scroll>` with no value, and a bare `<v-table>`.

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts`, the rule under test. The tests rely on its message IDs `dialogNotFullscreen`, `tableOutsideDataTable` and `scrollWithoutName`.

## Notes
- The filename matters. The data-table exemption is keyed to the `ui/organisms/DataTable.vue` path, while other paths, such as a view file under `modules/`, are not exempt.
- A bare `v-focusable-scroll` with no argument is treated the same as a missing directive. Both report `scrollWithoutName`.

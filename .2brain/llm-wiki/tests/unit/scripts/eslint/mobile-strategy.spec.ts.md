---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
source_sha256: 6b583685ea955bb2f12e19bf3f028de45857787633b365ad6750ebe22655db41
context_sha256: d6b0007735677ab5893ab712a831d21b79bfad85215164ac89451483edf9ba9e
generated_at: 2026-12-24T23:59:45.562654+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule. The rule reports a dialog, a data table or a plain table that lacks its phone strategy. Because the rule reads the template, every case is run through `vue-eslint-parser` on `.vue` sources.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for its runner on those statics.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the parser. `@typescript-eslint/parser` is the nested script parser, with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: runs the valid and invalid cases. The `as never` cast bypasses the rule's type against RuleTester's expected type.
- **Valid cases**:
  - `<v-dialog>` with a bound `:fullscreen` or a bare `fullscreen`.
  - `<v-table v-focusable-scroll="t('x')">`.
  - `<v-data-table-server>` in a file whose path ends in `src/ui/organisms/DataTable.vue`, the one place a Vuetify data table may be rendered.
  - A plain `<v-card>`, which the rule does not report.
- **Invalid cases** and their message IDs:
  - `<v-dialog max-width="420">` → `dialogNotFullscreen`
  - `<v-data-table>` in a module view file (a `views/` path under `src/modules/`) → `tableOutsideDataTable`
  - `<v-table v-focusable-scroll />` with no value → `scrollWithoutName`
  - `<v-table />` with no directive → `scrollWithoutName`

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts`, the rule under test. The message IDs asserted here (`dialogNotFullscreen`, `tableOutsideDataTable`, `scrollWithoutName`) must match the ones that rule defines.

## Notes
- The filename passed to each case affects the result. The wrapper exemption is tested with a path ending in `src/ui/organisms/DataTable.vue`, and the other cases use a placeholder `.vue` filename or a module view path.
- A `v-focusable-scroll` directive with no value counts as `scrollWithoutName`, the same as having no directive.

---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
source_sha256: 6b583685ea955bb2f12e19bf3f028de45857787633b365ad6750ebe22655db41
context_sha256: d6b0007735677ab5893ab712a831d21b79bfad85215164ac89451483edf9ba9e
generated_at: 2026-12-24T23:32:37.510052+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule. The rule reports a dialog, a data table or a plain table that lacks its phone strategy. It reads the template, so every case is run through `vue-eslint-parser` on `.vue` sources.

## Key elements
- **RuleTester setup**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for its runner on those statics.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the parser. It passes `@typescript-eslint/parser` as the inner script parser, with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: the test suite. The rule is cast to `never` to get past RuleTester's typing.
  - **Valid cases**:
    - `<v-dialog>` with `:fullscreen="fullscreen"` or a bare `fullscreen`.
    - `<v-table>` with `v-focusable-scroll="t('x')"`.
    - `<v-data-table-server>` in a file whose path ends in `src/ui/organisms/DataTable.vue`.
    - A `<v-card>`, which the rule does not cover.
  - **Invalid cases**:
    - `<v-dialog max-width="420">` reports `dialogNotFullscreen`.
    - `<v-data-table>` in a module view file (the test uses a `src/modules/.../views/` path) reports `tableOutsideDataTable`.
    - `<v-table v-focusable-scroll>` with no value reports `scrollWithoutName`.
    - A bare `<v-table>` reports `scrollWithoutName`.

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts`, the only module under test. The expected message IDs (`dialogNotFullscreen`, `tableOutsideDataTable`, `scrollWithoutName`) must match the ones that rule defines.

## Notes
- The file path decides some outcomes. `src/ui/organisms/DataTable.vue` is the one place a Vuetify data table may be rendered. The same table in another file, such as a module view, is an error.
- A `v-focusable-scroll` directive counts only if it has a value, which the tests treat as a name. Without one, or with no directive at all, the rule reports `scrollWithoutName`.

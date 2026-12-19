---
source: tests/unit/scripts/eslint/mobile-strategy.spec.ts
generated_at: 2026-12-19T04:45:45.028928+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/mobile-strategy.spec.ts

## Purpose
Unit tests for the `mobileStrategy` ESLint rule. The rule reports a dialog, data table or plain table that lacks its phone strategy. It reads the template, so every case is parsed as a `.vue` source through `vue-eslint-parser`.

## Key elements
- **Runner wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser`. The inner parser is `@typescript-eslint/parser`, with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('mobile-strategy', mobileStrategy as never, …)`**: runs the cases below. The rule is cast to `never` to get past the type check.
- **Valid cases**:
  - `<v-dialog>` with `:fullscreen="fullscreen"` or the bare `fullscreen` attribute.
  - `<v-table v-focusable-scroll="t('x')">`, where the directive has a value.
  - `<v-data-table-server>` in a file at `/repo/src/ui/organisms/DataTable.vue`, the wrapper and the only place a Vuetify data table may be rendered.
  - `<v-card>`, which the rule ignores.
- **Invalid cases** (each expects one error, checked by `messageId`):
  - `<v-dialog max-width="420">` gives `dialogNotFullscreen`.
  - `<v-data-table>` in a file at `/repo/src/modules/x/views/List.vue` gives `tableOutsideDataTable`.
  - `<v-table v-focusable-scroll />` with no value gives `scrollWithoutName`.
  - `<v-table />` with no directive gives `scrollWithoutName`.

## Relationships
- Imports `mobileStrategy` from `scripts/eslint/mobile-strategy.ts` and is the only thing in this file that exercises it.
- The tests depend on the rule's `messageId`s: `dialogNotFullscreen`, `tableOutsideDataTable` and `scrollWithoutName`.

## Notes
- Whether a data table is allowed depends on the filename. The test uses a `DataTable.vue` path under `ui/organisms/` as the exempt wrapper, and a path under a module's `views/` as a non-exempt one. Both paths are test fixtures and are not necessarily real files.
- The test titles don't say it, but the `v-focusable-scroll` cases show that a table needs the directive with a non-empty name value. The bare directive and a missing directive both give `scrollWithoutName`.

---
source: scripts/eslint/mobile-strategy.ts
source_sha256: 2d0993c45e00f1919d1025e53b8653cb909fdf9765798621f753302202065d84
context_sha256: cd7c7e5bd54f1ec24c525ab87667b1d34ea50623b5451d67633b458816260985
generated_at: 2026-12-14T07:52:52.968463+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/mobile-strategy.ts

## Purpose
Defines the custom ESLint rule `local/mobile-strategy`, which checks Vue templates for components that need a phone-friendly strategy. It reports at the element's line, so a new dialog or table that lacks its strategy fails lint where it is written.

## Key elements
- `mobileStrategy`: the rule, built with `ESLintUtils.RuleCreator`. It has no options, and its docs URL is `docs/build/design-lint.md#<name>`. It emits three message ids:
  - `dialogNotFullscreen`: the dialog tag does not bind the fullscreen attribute. The message points to `useFullscreenDialog()`.
  - `tableOutsideDataTable`: a data-table tag is used in a file that is not the table owner. The message names the owner file.
  - `scrollWithoutName`: a plain table tag has no `v-focusable-scroll` directive with a value, so its scroll region has no accessible name.
- `hasAttribute(element, name)`: true if the element has a static attribute `name` or a `v-bind` / `:name` binding of it.
- `directiveNamed(element, name)`: returns the `v-<name>` directive on the element, if any.
- `TemplateElement` and `TemplateAttribute`: minimal local types for the parts of `vue-eslint-parser` nodes that the rule reads.
- `checkElement`: the `VElement` visitor. It runs the three checks as an `if / else if` chain keyed on the element's tag name.

## Relationships
- `scripts/design-policy.ts`: supplies the `DESIGN_POLICY` object, whose `mobileStrategy` entry holds `dialogTag`, `dialogBinding`, `tableTags`, `tableOwner`, `plainTableTag` and `scrollDirective`, so the rule hard-codes no tag names.
- `scripts/eslint/index.ts`: a neighbor in the dependency graph, presumably where the rule is registered. Its contents are not shown here.
- `tests/unit/scripts/eslint/mobile-strategy.spec.ts`: the unit test for this rule.

## Notes
- The rule only works under a parser that exposes `defineTemplateBodyVisitor` (`vue-eslint-parser`). Without it, `create` returns an empty listener and nothing is reported.
- The owner check normalizes `\` to `/` in `context.filename` and uses `endsWith(policy.tableOwner)`, so the owner file is matched by path suffix.
- The `if / else if` chain means each element gets at most one report.
- `scrollWithoutName` fires when the directive is missing or has no value (`directive?.value == null`). Only the presence of a value is checked, not its content.
- The dialog check looks only for the presence of the binding. It does not check that the bound value comes from `useFullscreenDialog()`.

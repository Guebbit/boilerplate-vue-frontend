---
source: scripts/eslint/mobile-strategy.ts
source_sha256: 2d0993c45e00f1919d1025e53b8653cb909fdf9765798621f753302202065d84
context_sha256: cd7c7e5bd54f1ec24c525ab87667b1d34ea50623b5451d67633b458816260985
generated_at: 2026-12-14T09:40:34.010099+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/mobile-strategy.ts

## Purpose
Defines the custom ESLint rule `local/mobile-strategy`, which checks Vue templates so that components needing a phone strategy actually carry one. It reads the template, reports at the element's line, and so a new offending dialog or table fails where it is written.

## Key elements
- `mobileStrategy`: the rule, built with `ESLintUtils.RuleCreator`. Docs URLs resolve to `docs/build/design-lint.md#<rule-name>`. It takes no options and is `type: 'problem'`.
- Three message ids:
  - `dialogNotFullscreen`: a `<v-dialog>` that does not bind `fullscreen`. The expected fix is `:fullscreen="fullscreen"` from `useFullscreenDialog()`.
  - `tableOutsideDataTable`: a Vuetify data table used anywhere other than the `DataTable` wrapper, which owns `mobile-breakpoint`. The message interpolates `{{ owner }}`.
  - `scrollWithoutName`: a `<v-table>` without a `v-focusable-scroll` directive that has a value, so its scroll region has no accessible name.
- `hasAttribute(element, name)`: true if the element sets the attribute statically (`x`) or binds it (`:x`).
- `directiveNamed(element, name)`: finds the `v-<name>` directive on an element.
- `TemplateElement` / `TemplateAttribute`: minimal local interfaces for the `vue-eslint-parser` nodes the rule reads.
- `checkElement` (inside `create`): the per-element check, chosen by tag name. It is an if / else-if chain, so at most one finding is reported per element.

## Relationships
- `scripts/design-policy.ts`: supplies the `DESIGN_POLICY` export, whose `mobileStrategy` entry holds `dialogTag`, `dialogBinding`, `tableTags`, `tableOwner`, `plainTableTag` and `scrollDirective`. The rule hard-codes none of these names.
- `scripts/eslint/index.ts`: the plugin entry point that registers this rule under `local/mobile-strategy`.
- `tests/unit/scripts/eslint/mobile-strategy.spec.ts`: the unit tests for the rule.

## Notes
- The wrapper file is exempt from the table rule. It is detected by normalizing `context.filename` backslashes to `/` and testing `endsWith(policy.tableOwner)`.
- The rule only works with `vue-eslint-parser`. If `parserServices.defineTemplateBodyVisitor` is missing, `create` returns an empty listener and the rule does nothing.
- `scrollWithoutName` is reported when the directive is absent or has no value (`value == null`).
- Because the checks are an else-if chain, a `v-table` is never checked for the dialog or data-table cases. Those cases are tested first, so they take precedence if the tag configurations ever overlap.

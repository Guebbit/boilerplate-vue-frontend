---
source: scripts/eslint/no-number-input.ts
source_sha256: aaba56be1f922273bfca4b6bebba30d2ba89064a66acf57bb41a12b9dce52f3d
context_sha256: 23a5f16de760f8009a1baec5ef39b91e7478d882b1f86a9ebb2d0a419eb43be0
generated_at: 2026-12-14T07:53:11.815436+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/no-number-input.ts

## Purpose
Defines the custom ESLint rule `local/no-number-input`, which forbids `type="number"` on form inputs in templates. Following GOV.UK guidance (and WIG:40), numbers should be entered in a text field with a numeric keypad (`type="text" inputmode="numeric"`), because `type="number"` scrolls its value on mouse wheel, accepts `e`, and is announced poorly by assistive tech.

## Key elements
- `noNumberInput`: the exported rule, built with `ESLintUtils.RuleCreator`. Docs URL is `docs/build/design-lint.md#<rule name>`. Rule name is `no-number-input`, type `problem`, no options, `hasSuggestions: true`.
- `TYPED_TAGS`: the tags checked, `input` and `v-text-field`.
- `checkElement` (inside `create`): skips tags outside `TYPED_TAGS`, finds the `type` attribute, and reports at its location if its static value is `'number'`.
- Message ids: `numberInput` (the report) and `useNumericText` (the suggestion label).
- Suggestion: replaces the `type` attribute with `type="text" inputmode="numeric"`, or just `type="text"` if an `inputmode` attribute already exists.

## Relationships
- Imports `findAttribute`, `forEachElement`, `staticValue`, `tagOf` and the `TemplateElement` type from `./template-elements`. `forEachElement(context, checkElement)` drives the traversal of template elements.
- `scripts/eslint/index.ts` is a graph neighbor, presumably where the rule is registered. Its contents aren't shown here.
- `tests/unit/scripts/eslint/no-number-input.spec.ts` is the rule's unit test.

## Notes
- Suggestions only, never an autofix.
- `v-number-input` is deliberately not in `TYPED_TAGS`. Vuetify renders it as a text field with `inputmode="decimal"`, not `type="number"`.
- Only static `type` values are matched, via `staticValue`. Dynamic or bound types are not flagged by this code.

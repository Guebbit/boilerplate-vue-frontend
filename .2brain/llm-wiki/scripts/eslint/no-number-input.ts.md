---
source: scripts/eslint/no-number-input.ts
source_sha256: aaba56be1f922273bfca4b6bebba30d2ba89064a66acf57bb41a12b9dce52f3d
context_sha256: 23a5f16de760f8009a1baec5ef39b91e7478d882b1f86a9ebb2d0a419eb43be0
generated_at: 2026-12-14T09:40:59.510037+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/no-number-input.ts

## Purpose
Defines the custom ESLint rule `local/no-number-input`, which forbids `type="number"` on form inputs in templates. Following GOV.UK guidance (and WIG:40), a number should be entered in a text field with a numeric keypad (`type="text" inputmode="numeric"`). Native `type="number"` scrolls its value on a mouse wheel, accepts `e`, and is announced badly by assistive tech.

## Key elements
- `noNumberInput`: the exported rule, built with `ESLintUtils.RuleCreator`. Its docs URL is `docs/build/design-lint.md#<rule name>`. The rule is named `no-number-input`, has type `problem` and `hasSuggestions: true`, and takes no options.
- `MessageIds`: `numberInput` is the report message. `useNumericText` is the suggestion label.
- `TYPED_TAGS`: the checked tags, `input` and `v-text-field`.
- `checkElement` (inside `create`): skips other tags and elements whose `type` is missing or whose static value isn't `"number"`. Otherwise it reports on the `type` attribute's `loc` and offers one suggestion.
- The suggestion replaces the `type` attribute's range with `type="text"`. It adds `inputmode="numeric"` only if the element has no `inputmode` attribute.

## Relationships
- `./template-elements` supplies the helpers the rule uses: `forEachElement` (the traversal that `create` returns), `tagOf`, `findAttribute`, `staticValue` and the `TemplateElement` type.
- `scripts/eslint/index.ts` is the neighbor that registers local rules like this one (it is not imported by this file).
- `tests/unit/scripts/eslint/no-number-input.spec.ts` is the unit test for the rule.

## Notes
- Suggestions only, never an autofix.
- `v-number-input` is deliberately not checked. Vuetify renders it as a text field with `inputmode="decimal"`, not `type="number"`.
- Only static `type` values are matched (via `staticValue`), so a dynamic or bound `type` is not flagged.

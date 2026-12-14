---
source: scripts/eslint/submit-button.ts
source_sha256: ca90c31729120e936550088198c1814e6f8ad5d04b1ac2a442d9090e64d0cf58
context_sha256: 48af8a4ddb2e57685c9d33434b34cfeed7db9e4a0a2e17f055ffd3944912e558
generated_at: 2026-12-14T07:53:23.857082+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/submit-button.ts

## Purpose
Defines the custom ESLint rule `local/submit-button`, which refuses a button that is greyed out because the form is invalid. The reasoning is that a disabled Save gives no explanation, whereas a pressable Save can show every error on the first press. The rule cites WIG:45/46, GOV.UK guidance on disabled buttons, and Shopify Polaris.

## Key elements
- `submitButton`: the exported rule, built with `ESLintUtils.RuleCreator`. Its docs URL is `docs/build/design-lint.md#<name>`. It is of type `problem`, takes no options, and has a single message id, `disabledOnValidity`.
- `BUTTON_TAGS`: the tags checked, `v-btn` and `button`.
- `readsIsValid(node)`: recursively walks an expression AST and returns true if any `Identifier` named `isValid` appears (for example `isValid` or `form.isValid.value`). It skips the `parent`, `loc` and `range` keys, listed in `NOT_CHILDREN`, so it never walks back up the tree.
- `create` / `checkElement`: for each button element, finds the `disabled` attribute. If it is a directive (`:disabled`) and its expression reads `isValid`, the rule reports at the attribute's location.

## Relationships
- `scripts/eslint/template-elements.ts`: supplies `findAttribute`, `forEachElement`, `tagOf` and the `TemplateElement` type. The rule uses them to traverse template elements and read attributes. `forEachElement(context, checkElement)` provides the rule's visitor.
- `scripts/eslint/index.ts`: a neighbor in the graph. The rule is presumably registered there, but that is not visible in this file.
- `tests/unit/scripts/eslint/submit-button.spec.ts`: the unit test for this rule.

## Notes
- The rule does not require `:loading`, since a spinner is optional.
- Buttons disabled for other reasons, such as `!isDirty` (nothing changed) or `loading` (request in flight), remain allowed. Only expressions that mention `isValid` are flagged.
- Detection is by identifier name only. Any identifier called `isValid` counts, wherever it appears in the expression.
- Only a bound `:disabled` is checked. A static `disabled` attribute is ignored.

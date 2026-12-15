---
source: scripts/eslint/submit-button.ts
source_sha256: ca90c31729120e936550088198c1814e6f8ad5d04b1ac2a442d9090e64d0cf58
context_sha256: 18f1d1f770174e0fa9547b1f075770c77a5a270b70c91c757358c63a7b6f90ed
generated_at: 2026-12-14T09:41:16.694565+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/submit-button.ts

## Purpose
Defines the custom ESLint rule `local/submit-button`, which forbids greying out a button because the form is invalid. A disabled Save gives no reason; a pressable one can show every error (and focus the first) on the first press. The header cites WIG:45/46, GOV.UK and Shopify Polaris as sources.

## Key elements
- `submitButton` — the exported rule, built with `ESLintUtils.RuleCreator`. Name is `submit-button`, type `problem`, no options, doc URL `docs/understand/design-system.md#submit-button`.
- `MessageIds` / `disabledOnValidity` — the rule's only message, telling the author to leave the button pressable.
- `BUTTON_TAGS` — the tags checked: `v-btn` and `button`.
- `readsIsValid(node)` — recursive walk over an expression's AST (arrays and objects). It returns true if any `Identifier` is named `isValid`. It skips the `parent`, `loc` and `range` keys (`NOT_CHILDREN`) to avoid walking up the tree or into positions.
- `create` / `checkElement` — for each button element, finds the `disabled` attribute. If it is a directive (`:disabled`) whose expression reads `isValid`, it reports on the attribute's `loc`.

## Relationships
- `./template-elements` supplies `findAttribute`, `forEachElement`, `tagOf` and the `TemplateElement` type. The rule's visiting is delegated to `forEachElement(context, checkElement)`.
- `scripts/eslint/index.ts` is a neighbor in the same directory, presumably where the rule is registered as `local/submit-button`. That wiring isn't visible in this file.
- `tests/unit/scripts/eslint/submit-button.spec.ts` is the rule's unit test.
- `tests/cross-cutting/module-map.spec.ts` is a neighbor in the graph. This file shows no direct interaction with it.

## Notes
- Deliberately narrow: only `isValid` in a `:disabled` binding is flagged. Disabling for `!isDirty` or `loading` (nothing changed, or a request in flight) stays allowed.
- It does not require a `:loading` prop.
- A static `disabled` attribute, which is not a directive, is never reported.
- Matching is by identifier name only, so `isValid`, `form.isValid.value` and any other expression containing that identifier match.

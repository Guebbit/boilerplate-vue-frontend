---
source: scripts/eslint/field-autofill.ts
source_sha256: 97d53adef6bc107413e8d6f59ac781211cdb7df61239a78cf41c683e8fc04523
context_sha256: 1aef5fd3c871aa612d02cf34fa2189f02a7ae06a363d71e1a9c49bd96009bd1b
generated_at: 2026-12-14T09:40:03.117485+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/field-autofill.ts

## Purpose
Defines the custom ESLint rule `local/field-autofill`. It flags text fields in Vue templates that don't say what they are, so browsers and password managers can autofill them and mobile keyboards fit. It is based on Vercel Web Interface Guidelines items WIG:39, 40, 43 and 48. It only offers suggestions and never autofixes, because `eslint --fix` in lint-staged would otherwise rewrite frozen hits in every file someone touches.

## Key elements
- `fieldAutofill`: the exported rule, built with `ESLintUtils.RuleCreator`. It has no options, `hasSuggestions: true`, type `problem`, and docs URL `docs/understand/design-system.md#field-autofill`.
- `isTextField`: true for `v-text-field`, `v-autocomplete`, `v-combobox` and `v-otp-input`, and for `<input>` whose static type is in `TEXT_TYPES` (or has no type). An `<input>` with a bound `:type` is skipped.
- `isWrongValue`: true only when an attribute is static and its value is outside an allowed list. Bound values are never judged.
- `append`: builds a suggestion that inserts one attribute at `appendPoint(element)` in the start tag.
- `checkField`: runs the checks and reports these message ids:
  - `missingAutocomplete`: no `autocomplete`. Suggestion `addAutocompleteOff`.
  - `missingName`: no `name`. No suggestion.
  - `emailType` / `telType`: the `email` / `tel` token is present without a matching `type`. Suggestion `addType`.
  - `codeInputmode`: `one-time-code` without `inputmode` `numeric` or `decimal`. Suggestion `addInputmode`.
  - `spellcheck`: an `email`, `username` or `one-time-code` token without `spellcheck="false"`. Suggestion `addSpellcheck`.

## Relationships
- `./template-elements` supplies the template helpers: `forEachElement` (drives the rule's visitor), `findAttribute`, `staticValue`, `tagOf`, `spreadsAttributes`, `appendPoint` and the `TemplateElement` / `TemplateAttribute` types.
- `scripts/eslint/index.ts` is a neighbor in the graph. The rule is exported for registration there, though the registration itself isn't visible in this file.
- `tests/unit/scripts/eslint/field-autofill.spec.ts` is the unit test for this rule.

## Notes
- An element with `v-bind="props"` (spread attributes) skips the `autocomplete`, `name`, `inputmode` and `spellcheck` checks. The `email` / `tel` type checks are not gated on the spread.
- A bound `:type` makes `typeValue` undefined, which skips the type checks.
- A suggestion is offered only when the attribute is missing. If a wrong value is present, the report has no suggestion, since appending would duplicate the attribute.
- Tokens are read from a static `autocomplete` value, split on whitespace. A bound `:autocomplete` yields no tokens, so the token-based checks don't fire.
- The `type` check uses `type ? staticValue(type) : 'text'`, so a missing `type` is treated as `text`. This applies to `v-*` fields as well as `<input>`.

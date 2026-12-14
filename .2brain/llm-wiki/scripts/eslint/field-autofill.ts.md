---
source: scripts/eslint/field-autofill.ts
source_sha256: 97d53adef6bc107413e8d6f59ac781211cdb7df61239a78cf41c683e8fc04523
context_sha256: 1aef5fd3c871aa612d02cf34fa2189f02a7ae06a363d71e1a9c49bd96009bd1b
generated_at: 2026-12-14T07:52:23.853956+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/eslint/field-autofill.ts

## Purpose
Defines the custom ESLint rule `local/field-autofill`. It flags text fields in Vue templates that don't say what they are, so browsers and password managers can autofill them and mobile keyboards fit. It is based on Vercel Web Interface Guidelines items WIG:39, 40, 43 and 48. It only offers suggestions and never autofixes. Otherwise `eslint --fix` in lint-staged would rewrite frozen hits in every file someone touches.

## Key elements
- `fieldAutofill`: the exported rule, built with `ESLintUtils.RuleCreator`. Its docs link is `docs/understand/design-system.md#field-autofill`. It takes no options, has `type: 'problem'` and `hasSuggestions: true`.
- `isTextField`: matches `v-text-field`, `v-autocomplete`, `v-combobox` and `v-otp-input`. It also matches `<input>` with a static text-like `type` (`text`, `email`, `tel`, `url`, `search`, `password`, `number`; no `type` counts as `text`). An `<input>` with a bound `:type` is skipped.
- `isWrongValue`: true only for a static attribute whose value is outside an allowed list. Bound values are never judged.
- `append`: builds a suggestion that inserts an attribute after the start tag, using `appendPoint`.
- Reported message ids:
  - `missingAutocomplete`: no `autocomplete`. The suggestion adds `autocomplete="off"`.
  - `missingName`: no `name`. It has no suggestion.
  - `emailType` / `telType`: the `email` / `tel` token without a matching `type`.
  - `codeInputmode`: the `one-time-code` token without `inputmode` `numeric` or `decimal`.
  - `spellcheck`: an `email`, `username` or `one-time-code` token without `spellcheck="false"`.
- `FIELD_TAGS`, `TEXT_TYPES`, `NO_SPELLCHECK_TOKENS`: the constant sets that drive these checks.

## Relationships
- `./template-elements` supplies the template helpers: `forEachElement`, `findAttribute`, `staticValue`, `tagOf`, `spreadsAttributes`, `appendPoint`, and the `TemplateElement` and `TemplateAttribute` types. This file does no template parsing itself.
- `scripts/eslint/index.ts` is a neighbor in the dependency graph. It presumably registers this rule under `local/field-autofill`, but that registration isn't visible in this file.
- `tests/unit/scripts/eslint/field-autofill.spec.ts` is the rule's unit test.

## Notes
- An element with a spread attribute (`v-bind="props"`, detected by `spreadsAttributes`) skips the checks for missing `autocomplete`, `name`, `inputmode` and `spellcheck`. The `emailType` and `telType` checks do not depend on `spreads`. They run whenever `type` is static or absent.
- Autocomplete tokens are read from a static `autocomplete` value, split on whitespace. A bound `:autocomplete` yields no tokens, so the token-based checks don't fire.
- A suggestion is offered only when the attribute is missing. If a wrong value is present, the report has an empty suggestion list, because appending would duplicate the attribute.
- `autocomplete="off"` is accepted as a valid way to say "do not fill".

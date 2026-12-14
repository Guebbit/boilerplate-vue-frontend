---
source: tests/unit/scripts/eslint/field-autofill.spec.ts
source_sha256: 3a740d0d9dbcf1d95bf6e8b907222ffde10c80229e7f330212775830fa5a233c
context_sha256: 8bfe6cbc0fbc3c07b7a4a07f68e2201bc0921b4c5388a8cf851da0bbe5c24a6c
generated_at: 2026-12-14T09:20:32.473504+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/field-autofill.spec.ts

## Purpose
Vitest unit tests for the `field-autofill` ESLint rule. The rule reports text fields that lack `autocomplete` and `name`, or whose `autocomplete` token doesn't agree with `type`, `inputmode` and `spellcheck`. The tests run the rule against `.vue` templates through ESLint's `RuleTester`.

## Key elements
- **RuleTester setup**: `RuleTester.describe` and `RuleTester.it` are pointed at vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` using `vue-eslint-parser`, with `@typescript-eslint/parser` for script blocks, so the template is parsed.
- **`sfc(template)`**: helper that wraps a template in `<template>…</template>` and gives it a virtual filename ending in `.vue`, so the Vue parser handles it.
- **`tester.run('field-autofill', fieldAutofill as never, …)`**: the valid and invalid cases.
- **Valid cases** cover:
  - `v-text-field` in kebab and Pascal case.
  - `v-otp-input`, `v-autocomplete`, `v-combobox`, and a plain `<input>`.
  - Bound attributes (`:autocomplete`, `:type`, `:inputmode`, `:spellcheck`), which skip the checks that need the value.
  - Non-text inputs (checkbox, file, hidden, date).
  - A `v-bind` spread.
  - A non-field element (`<div />`).
- **Invalid cases** and their message IDs:
  - `missingAutocomplete`, with an `addAutocompleteOff` suggestion.
  - `missingName`, with no suggestion.
  - `emailType` and `telType`, with an `addType` suggestion (`data.type` is `email` or `tel`).
  - `codeInputmode`, with an `addInputmode` suggestion that adds `numeric`.
  - `spellcheck`, with an `addSpellcheck` suggestion.

## Relationships
Imports `fieldAutofill` from `scripts/eslint/field-autofill.ts` and exercises it. That is the only module under test.

## Notes
- Suggestions append the new attribute at the end of the tag. Examples are `type="email"` after `spellcheck="false"`, and `inputmode="numeric"` after `spellcheck`.
- A wrong existing value is reported with no suggestion. For example, `inputmode="text"` on a one-time-code field and `spellcheck="true"` produce no suggestions, because appending would duplicate the attribute.
- An `autocomplete` of `section-a email` is still recognised as `email`. With `type="text"`, it reports both `emailType` (no suggestion) and `spellcheck` (with a suggestion).
- `inputmode="decimal"` is accepted for `one-time-code` as well as `numeric`.
- The rule is cast `as never` to satisfy `RuleTester`'s types.

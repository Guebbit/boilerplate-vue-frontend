---
source: tests/unit/scripts/eslint/field-autofill.spec.ts
source_sha256: 3a740d0d9dbcf1d95bf6e8b907222ffde10c80229e7f330212775830fa5a233c
context_sha256: 8bfe6cbc0fbc3c07b7a4a07f68e2201bc0921b4c5388a8cf851da0bbe5c24a6c
generated_at: 2026-12-14T12:36:41.010335+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/field-autofill.spec.ts

## Purpose
Vitest spec for the `field-autofill` ESLint rule in `scripts/eslint/field-autofill.ts`. The rule reports text fields that lack `autocomplete` and `name`, or whose `autocomplete` token doesn't match the field's `type`, `inputmode` and `spellcheck`. The spec runs ESLint's `RuleTester` over `.vue` templates.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` that uses `vue-eslint-parser` with `@typescript-eslint/parser` for script blocks, so templates are parsed.
- **`sfc(template)`**: a helper that wraps a template string in `<template>…</template>` and gives it a placeholder `.vue` filename, so the sources are parsed as Vue files.
- **`tester.run('field-autofill', fieldAutofill as never, …)`**: the valid and invalid cases.
  - **Valid cases**:
    - `v-text-field` / `VTextField` / `input` with `name` and `autocomplete`.
    - Correct pairings: `email` with `type="email"`, `tel` with `type="tel"`, `one-time-code` with `inputmode` `numeric` or `decimal`, and `username` with `spellcheck="false"`.
    - `v-autocomplete` and `v-combobox` with `autocomplete="off"`.
    - Bound `:autocomplete`, `:type`, `:inputmode` and `:spellcheck`, which the rule can't read, so the checks that need them stay quiet.
    - Non-text inputs (`checkbox`, `file`, `hidden`, `date`).
    - `v-bind="props"` spreads.
    - Non-field elements such as `<div />`.
  - **Invalid cases and message IDs**:
    - `missingAutocomplete`, with the suggestion `addAutocompleteOff`.
    - `missingName`, with no suggestion.
    - `emailType` and `telType`, with the suggestion `addType` (`data.type` is `email` or `tel`).
    - `codeInputmode`, with the suggestion `addInputmode` (appends `inputmode="numeric"`).
    - `spellcheck`, with the suggestion `addSpellcheck` (appends `spellcheck="false"`).

## Relationships
It imports and tests the `fieldAutofill` rule from `scripts/eslint/field-autofill.ts`. The rule is cast `as never` to satisfy `RuleTester`'s types.

## Notes
- A suggestion appends the new attribute at the end of the tag.
- A wrong existing value gets no suggestion, because appending would write the attribute twice. This applies to `inputmode="text"` on a one-time-code field and to `spellcheck="true"`.
- The `emailType` error on `autocomplete="section-a email"` with `type="text"` has no suggestion, since `type` is already declared.
- `autocomplete="section-a email"` shows that the rule finds the field's token even when it follows a section prefix.
- A missing `type` on an email field gets a suggestion, but `type="text"` does not.
- `<input />` with no attributes yields two errors: `missingAutocomplete` (with a suggestion) and `missingName`.

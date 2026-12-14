---
source: tests/unit/scripts/eslint/no-number-input.spec.ts
source_sha256: 36a264be03a23d684e19b109b2ca64c1d1419e5064910fa39288e575468a6a4b
context_sha256: 8bec05f0fc4acdb5d0093ed0467bb48149df55aa9d5ba7b492b71e08b6be3a36
generated_at: 2026-12-14T09:21:35.882660+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/no-number-input.spec.ts

## Purpose
Vitest unit tests for the custom ESLint rule `noNumberInput` (`scripts/eslint/no-number-input`). The rule reports `type="number"` on inputs and suggests a text field with a numeric keypad instead. `v-number-input` is explicitly allowed.

## Key elements
- **`RuleTester` wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe`/`it`, because vitest has no globals and `RuleTester` looks for its runner on these statics.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the parser, `@typescript-eslint/parser` as the inner script parser, `ecmaVersion: 'latest'`, and `sourceType: 'module'`. This lets `.vue` templates be parsed.
- **`sfc(template)`**: helper that wraps a template string in `<template>…</template>` and returns `{ code, filename }` with a `.vue` filename, so the template is parsed as a Vue single-file component.
- **`tester.run('no-number-input', noNumberInput as never, …)`**: the test cases.
  - **Valid:**
    - `type="text"` with `inputmode="numeric"`
    - `<input type="email">`
    - a dynamic `:type="kind"`
    - `<v-number-input />` (Vuetify renders it as a text field with `inputmode="decimal"`)
    - `type="number"` on a non-input element (`<div>`)
  - **Invalid:**
    - `<input type="number" />`
    - `<v-text-field label="x" type="number" inputmode="decimal" />`
  - Each invalid case expects an error with `messageId: 'numberInput'` and one suggestion with `messageId: 'useNumericText'`.

## Relationships
- Imports `noNumberInput` from `scripts/eslint/no-number-input.ts` and runs it as the rule under test. The `as never` cast bypasses the rule's type against `RuleTester`'s expected type.

## Notes
- The suggestion rewrites `type="number"` to `type="text"` and adds `inputmode="numeric"`.
- If the element already has an `inputmode` (for example `decimal`), the fix keeps it and does not add a second one.
- The rule is only exercised on Vue single-file component sources.
- The `noNumberInput` import sits below the `tester` setup rather than with the other imports.

---
source: tests/unit/scripts/eslint/no-number-input.spec.ts
source_sha256: 36a264be03a23d684e19b109b2ca64c1d1419e5064910fa39288e575468a6a4b
context_sha256: 8bec05f0fc4acdb5d0093ed0467bb48149df55aa9d5ba7b492b71e08b6be3a36
generated_at: 2026-12-14T12:37:45.399906+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/no-number-input.spec.ts

## Purpose
Unit tests for the custom ESLint rule `no-number-input`. The rule reports `type="number"` on template elements and suggests a text field with a numeric keypad (`type="text" inputmode="numeric"`). `v-number-input` is allowed.

## Key elements
- **`RuleTester` setup**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and RuleTester looks for its runner on those statics.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the parser and `@typescript-eslint/parser` as the inner script parser (`ecmaVersion: 'latest'`, `sourceType: 'module'`), so `.vue` templates are parsed.
- **`sfc(template)`**: helper that wraps a template string in `<template>…</template>` and returns `{ code, filename }`, using a `.vue` filename so the source is treated as a Vue single-file component.
- **`tester.run('no-number-input', noNumberInput as never, …)`**: runs the rule against the cases below.
  - **Valid cases**:
    - `type="text"` with `inputmode="numeric"`
    - `type="email"`
    - a dynamic `:type="kind"`
    - `<v-number-input />`
    - `<div type="number" />`
  - **Invalid cases** (each expects error `numberInput` with one suggestion `useNumericText`):
    - `<input type="number" />` becomes `<input type="text" inputmode="numeric" />`.
    - `<v-text-field label="x" type="number" inputmode="decimal" />` becomes `type="text"` with the existing `inputmode="decimal"` kept.

## Relationships
- Imports `noNumberInput` from `scripts/eslint/no-number-input.ts` and tests it. It uses the message IDs `numberInput` and `useNumericText`, so these must match that rule.

## Notes
- The `<v-number-input />` valid case is commented as correct because Vuetify renders it as a text field with `inputmode="decimal"`, not `type="number"`.
- `<div type="number" />` is valid, so the rule does not flag every element that carries the attribute.
- Dynamic `:type` bindings are not flagged.
- The rule is cast `as never` to bypass type mismatches with `RuleTester`.
- The rule import comes after the tester setup, not at the top of the file.

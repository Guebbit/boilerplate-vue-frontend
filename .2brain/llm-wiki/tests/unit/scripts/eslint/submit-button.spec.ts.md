---
source: tests/unit/scripts/eslint/submit-button.spec.ts
generated_at: 2026-12-14T12:38:08.741266+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/submit-button.spec.ts

## Purpose
Unit tests for the custom ESLint rule `scripts/eslint/submit-button`. The rule reports a button that is greyed out by form validity (`isValid`). A button disabled while sending or while nothing changed is allowed. The tests run through ESLint's `RuleTester` against `.vue` sources, so the template is parsed.

## Key elements
- **RuleTester wiring**: assigns vitest's `describe` and `it` to `RuleTester.describe` and `RuleTester.it`, because vitest has no globals.
- **`tester`**: a `RuleTester` that uses `vue-eslint-parser`, with `@typescript-eslint/parser` for script blocks (`ecmaVersion: 'latest'`, `sourceType: 'module'`).
- **`sfc(template)`**: helper that wraps a template string in `<template>…</template>` and returns `{ code, filename: 'a.vue' }`. The filename is a placeholder so the source is treated as a Vue file, not a file in the repository.
- **`tester.run('submit-button', …)`**: the test suite.
  - **Valid cases**:
    - `<v-btn type="submit" />`
    - `:loading="loading"`
    - `:disabled="loading"`
    - `:disabled="!isDirty"`
    - a static `disabled` attribute
    - `<v-text-field :disabled="!isValid" />` (not a button)
  - **Invalid cases**: each expects a single `disabledOnValidity` error.
    - `:disabled="!isValid"`
    - `loading || !isValid`
    - `!form.isValid.value`
    - `isValid === false` on a native `<button>`

## Relationships
- Imports `submitButton` from `scripts/eslint/submit-button.ts` and runs it as the rule under test. The import is cast `as never` to satisfy `RuleTester`'s typing.
- The tests rely on the rule's `disabledOnValidity` message ID.

## Notes
- The rule applies to native `<button>` and `<v-btn>`, whether or not `type="submit"` is set. One invalid case has no `type` attribute.
- Non-button elements such as `<v-text-field>` are not reported, even with `:disabled="!isValid"`.

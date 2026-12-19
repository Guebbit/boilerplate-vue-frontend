---
source: tests/unit/scripts/eslint/submit-button.spec.ts
source_sha256: 81fdc31bd107ecbc96c63899c482d6e7ab611f6f704d21f68116bf47fcc03c9e
context_sha256: 4d1bf79556afe5d58a504f5d03e9ecd84aba03c10541bbabe682b8b28a9fe01f
generated_at: 2026-12-19T06:44:43.808604+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/submit-button.spec.ts

## Purpose
Unit tests for the custom ESLint rule `submitButton` (`scripts/eslint/submit-button`). The rule reports a button that is greyed out based on form validity (`isValid`). A button disabled while sending or while nothing has changed stays allowed.

## Key elements
- **`RuleTester.describe` / `RuleTester.it`**: Set to vitest's `describe` and `it`. `RuleTester` looks for its runner on these statics, and vitest has no globals.
- **`tester`**: A `RuleTester` that uses `vue-eslint-parser` with `@typescript-eslint/parser` for script blocks (`ecmaVersion: 'latest'`, `sourceType: 'module'`). This makes it parse `.vue` templates.
- **`sfc(template)`**: Helper that wraps a template string in `<template>…</template>` and returns `{ code, filename }`. The filename is a `.vue` name, so the template parser is used.
- **`tester.run('submit-button', submitButton as never, …)`**: Runs the rule against the cases below. The `as never` cast bypasses the rule's typing.
  - **Valid**:
    - `<v-btn type="submit" />`
    - `:loading="loading"`
    - `:disabled="loading"`
    - `:disabled="!isDirty"`
    - a bare `disabled` attribute
    - `<v-text-field :disabled="!isValid" />` (not a button)
  - **Invalid** (each expects one `disabledOnValidity` error):
    - `:disabled="!isValid"`
    - `:disabled="loading || !isValid"` (no `type="submit"`)
    - `:disabled="!form.isValid.value"`
    - `<button :disabled="isValid === false">`

## Relationships
- Imports `submitButton` from `scripts/eslint/submit-button.ts`, the rule under test. It checks that rule's `disabledOnValidity` message ID and its handling of `v-btn` and native `button` elements.

## Notes
- The invalid cases include a `v-btn` and a `<button>` without `type="submit"`. So the rule is not limited to buttons that explicitly declare `type="submit"`.
- Non-button elements such as `v-text-field` are not reported, even with `:disabled="!isValid"`.
- Every case uses a `.vue` filename, so the template parser is always active.

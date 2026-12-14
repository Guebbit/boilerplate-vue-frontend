---
source: tests/unit/scripts/eslint/submit-button.spec.ts
source_sha256: 81fdc31bd107ecbc96c63899c482d6e7ab611f6f704d21f68116bf47fcc03c9e
context_sha256: 4d1bf79556afe5d58a504f5d03e9ecd84aba03c10541bbabe682b8b28a9fe01f
generated_at: 2026-12-14T09:21:59.460323+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/submit-button.spec.ts

## Purpose
Unit tests for the custom ESLint rule `submitButton` in `scripts/eslint/submit-button`. The rule reports a button whose `disabled` binding depends on form validity (`isValid`). A button disabled while sending or while nothing changed (for example, `loading` or `!isDirty`) stays allowed.

## Key elements
- **Vitest wiring**: assigns `RuleTester.describe` and `RuleTester.it` to Vitest's `describe` and `it`, because Vitest has no globals.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the main parser and `@typescript-eslint/parser` for script blocks. It uses `ecmaVersion: 'latest'` and `sourceType: 'module'`, so `.vue` templates are parsed.
- **`sfc(template)`**: helper that wraps a template string in `<template>…</template>` and returns `{ code, filename }`, using a placeholder `.vue` filename so the Vue parser handles the source.
- **`tester.run('submit-button', submitButton as never, …)`**: runs the cases below.
  - **Valid**:
    - `<v-btn type="submit" />`
    - `:loading`
    - `:disabled="loading"`
    - `:disabled="!isDirty"`
    - a static `disabled`
    - a `<v-text-field :disabled="!isValid" />`, which is not a button
  - **Invalid** (each expects one error with `messageId: 'disabledOnValidity'`):
    - `:disabled="!isValid"`
    - `:disabled="loading || !isValid"`
    - `:disabled="!form.isValid.value"`
    - `<button :disabled="isValid === false">`

## Relationships
- Imports `submitButton` from `scripts/eslint/submit-button.ts` and tests it directly. The rule's `disabledOnValidity` message ID is what the invalid cases assert.

## Notes
- The rule is cast `as never` to satisfy `RuleTester`'s typing.
- The `invalid` cases without `type="submit"` (`<v-btn :disabled="loading || !isValid" />` and similar) and the plain `<button>` case show the rule is not limited to `type="submit"` buttons.
- A non-button element with `!isValid` (`v-text-field`) is valid, so the rule targets buttons only.

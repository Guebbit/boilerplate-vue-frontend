---
source: tests/unit/scripts/eslint/template-directive-description.spec.ts
source_sha256: 9e123f432469b07ddd4e3a83051c30e62d6153a2ce61b1da57bdf6725023042f
context_sha256: aedb034e40943ef93889d2bd158506bc5f63e934ce81b8c3b560a1c0a0bdc4a4
generated_at: 2026-12-14T09:22:08.269054+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/template-directive-description.spec.ts

## Purpose
Unit tests for the custom ESLint rule `templateDirectiveDescription`. The rule reports an `eslint-disable` directive comment inside a Vue template that gives no reason. The tests run under vitest using ESLint's `RuleTester`.

## Key elements
- **`RuleTester.describe` / `RuleTester.it` assignments**: `RuleTester` finds its test runner on these statics, and vitest has no globals, so they are set to vitest's `describe` and `it`.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` (`ecmaVersion: 'latest'`, `sourceType: 'module'`). All cases use `.vue` filenames so the template is parsed.
- **`tester.run('template-directive-description', ...)`**: runs the rule against the cases below. The rule is cast `as never` to satisfy the `RuleTester` typing.
  - **Valid**:
    - `eslint-disable-next-line vue/no-v-html -- sanitised upstream` (has a reason after `--`).
    - An ordinary template comment, which is not a directive.
    - A `.vue` file with only a `<script setup>` block and no template.
  - **Invalid** (each expects a single `missingDescription` error):
    - `eslint-disable-next-line vue/no-v-html` with no reason.
    - A bare `eslint-disable`.
    - `eslint-disable-line vue/no-v-html` with no reason.

## Relationships
- Imports `templateDirectiveDescription` from `scripts/eslint/template-directive-description.ts`, the rule under test.

## Notes
- The tests use `vue-eslint-parser` because the default parser does not produce `templateBody.comments`, which the rule reads. Without it the rule would have no template comments to inspect.
- The only message ID asserted is `missingDescription`.

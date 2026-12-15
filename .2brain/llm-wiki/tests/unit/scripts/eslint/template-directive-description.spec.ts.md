---
source: tests/unit/scripts/eslint/template-directive-description.spec.ts
source_sha256: 9e123f432469b07ddd4e3a83051c30e62d6153a2ce61b1da57bdf6725023042f
context_sha256: aedb034e40943ef93889d2bd158506bc5f63e934ce81b8c3b560a1c0a0bdc4a4
generated_at: 2026-12-14T12:38:17.648789+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/template-directive-description.spec.ts

## Purpose
Vitest-driven `RuleTester` suite for the custom ESLint rule `templateDirectiveDescription`. The rule reports an `eslint-disable` directive in a Vue template comment that gives no reason. The tests run against `.vue` sources parsed with `vue-eslint-parser`, because the rule reads `templateBody.comments`, which the default parser does not produce.

## Key elements
- **`RuleTester.describe` / `RuleTester.it`**: Set to vitest's `describe` and `it`. `RuleTester` looks for its test runner on these statics, and vitest has no globals.
- **`tester`**: A `RuleTester` configured with `vue-eslint-parser`, `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`tester.run('template-directive-description', ...)`**: Runs the rule, cast `as never`, against these cases.
  - **Valid cases:**
    - `eslint-disable-next-line vue/no-v-html -- sanitised upstream` has a description after `--`.
    - An ordinary comment (`a note about the markup`) is not a directive.
    - A `.vue` file with only `<script setup>` has no template to read.
  - **Invalid cases** (each expects one `missingDescription` error):
    - `eslint-disable-next-line vue/no-v-html` with no description.
    - A bare `eslint-disable`.
    - `eslint-disable-line vue/no-v-html` with no description.

## Relationships
- Imports `templateDirectiveDescription` from `scripts/eslint/template-directive-description.ts`, the rule under test. The spec checks the `missingDescription` message ID it reports.

## Notes
- Every case sets a `.vue` filename (a placeholder, not a real repository file), so the Vue parser handles the template.
- Only the `missingDescription` message ID is asserted, and each invalid case expects exactly one error.

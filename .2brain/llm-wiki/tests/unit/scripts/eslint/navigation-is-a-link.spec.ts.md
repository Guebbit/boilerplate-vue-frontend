---
source: tests/unit/scripts/eslint/navigation-is-a-link.spec.ts
generated_at: 2026-12-19T06:44:23.634508+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/navigation-is-a-link.spec.ts

## Purpose
Vitest unit tests for the `navigation-is-a-link` ESLint rule. The rule reports a click handler whose only job is `router.push` or `router.replace`, written inline or through a same-file function. For the inline form it suggests using `:to` instead. The tests run the rule against `.vue` sources, so the template gets parsed.

## Key elements
- **RuleTester setup**: `RuleTester.describe` and `RuleTester.it` are assigned from vitest, because vitest has no globals and RuleTester looks for its runner on those statics.
- **`tester`**: a `RuleTester` using `vue-eslint-parser` as the parser. `@typescript-eslint/parser` handles the script blocks (`ecmaVersion: 'latest'`, `sourceType: 'module'`).
- **`sfc(template, script?)`**: helper that builds an in-memory `.vue` source (virtual filename `a.vue`, not a real file in the repository) from a `<template>` and an optional `<script setup lang="ts">`.
- **`tester.run('navigation-is-a-link', navigationIsALink as never, …)`**: the rule under test, cast to `never` to satisfy RuleTester's types.
- **Valid cases**:
  - `:to` bindings.
  - Handlers that do something else (`api.save()`).
  - Handlers that save first and then push.
  - `router.back()`.
  - `other.push(...)`.
  - Unknown handler identifiers.
  - A template with no handler.
- **Invalid cases**: all report `useLink` with `data.method` set to `push` or `replace`.
  - Inline `router.push('/x')` and `$router.replace({...})` offer an `addTo` suggestion. The `replace` case adds a `replace` attribute alongside `:to`.
  - An inline arrow function (`() => router.push(...)`) is reported with no suggestions.
  - Handlers resolved through same-file functions are reported with no suggestions. These cover an arrow function, an `async function` with `await`, and a block body that returns `router.replace`.

## Relationships
- Imports `navigationIsALink` from `scripts/eslint/navigation-is-a-link.ts`, the only module under test, and checks its `useLink` and `addTo` message IDs and its reporting and suggestion behavior.

## Notes
- Suggestion output is only asserted for the inline-expression form. The arrow-function and same-file-function forms are expected to have empty `suggestions`.
- Both `router` and `$router` are recognized as the receiver in the tested cases.

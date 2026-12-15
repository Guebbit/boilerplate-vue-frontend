---
source: tests/unit/scripts/eslint/navigation-is-a-link.spec.ts
generated_at: 2026-12-14T12:37:22.982624+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/navigation-is-a-link.spec.ts

## Purpose
Unit tests for the `navigation-is-a-link` ESLint rule. The rule reports a click handler whose only job is `router.push` or `router.replace`, whether written inline or through a function in the same file. For the inline form it suggests using `:to` instead.

## Key elements
- **`RuleTester` setup**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals.
- **`tester`**: a `RuleTester` that uses `vue-eslint-parser` with `@typescript-eslint/parser` as the script parser, so `.vue` sources are parsed including their templates.
- **`sfc(template, script?)`**: builds a test case from a `<template>` and, if a script is given, a `<script setup lang="ts">`. The case's filename is set to a `.vue` name.
- **`tester.run('navigation-is-a-link', navigationIsALink, …)`**: runs the valid and invalid cases against the rule.

## Test cases
- **Valid (not reported):**
  - `:to` bindings.
  - Handlers that do something other than navigate, such as `api.save()`.
  - Handlers that save and then push.
  - `router.back()`.
  - `other.push(...)`.
  - A handler that resolves to `router.back()`.
  - An unknown handler.
  - An element with no handler.
- **Invalid (reported with `useLink` and the `method` data):**
  - Inline `router.push('/x')`. It carries an `addTo` suggestion that produces `:to="'/x'"`.
  - Inline `$router.replace({ name: 'home' })`. Its suggestion produces `:to="{ name: 'home' }" replace`.
  - An inline arrow function, `() => router.push(...)`. It has no suggestions.
  - Handlers that resolve to a same-file function whose only job is navigation. This covers an arrow function, an `async function` with `await`, and a block body with `return router.replace(...)`. None of these has suggestions.

## Relationships
- Imports `navigationIsALink` from `scripts/eslint/navigation-is-a-link.ts`, the rule under test. It casts the rule `as never` when passing it to `tester.run`.

## Notes
- Suggestions are only expected for the direct inline call form. Arrow-function and same-file-function handlers are reported with `suggestions: []`.
- The `import { navigationIsALink }` statement comes after the `RuleTester` setup code, not with the other imports at the top.

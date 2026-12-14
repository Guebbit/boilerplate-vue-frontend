---
source: tests/unit/scripts/eslint/navigation-is-a-link.spec.ts
source_sha256: a2405fb9b41d1f8e41bce852ee75b591c4ec2e1236939cc3b4034e0d4324d30a
context_sha256: d6b3d06c29cb2fbbce34bd7029e127014e24d2366334568497cfb1951e553f9e
generated_at: 2026-12-14T09:21:13.609900+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/navigation-is-a-link.spec.ts

## Purpose
Vitest-driven `RuleTester` suite for the custom ESLint rule `navigationIsALink`. The rule reports a click handler whose only job is `router.push` or `router.replace`, either inline or through a same-file function. It suggests `:to` for the inline form. The tests run against `.vue` sources so the template is parsed.

## Key elements
- **RuleTester wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, since vitest has no globals.
- **`tester`**: a `RuleTester` using `vue-eslint-parser`, with `@typescript-eslint/parser` as the inner script parser (`ecmaVersion: 'latest'`, `sourceType: 'module'`).
- **`sfc(template, script?)`**: builds a test case, `{ code, filename }`, where the filename is a fixed placeholder `.vue` name. It wraps the template in `<template>` and adds a `<script setup lang="ts">` block only when a script is given.
- **Valid cases**:
  - `:to` already used.
  - A handler that does something else (`api.save()`).
  - A handler that saves and then pushes (inline or via a function).
  - `router.back()`, either inline or via a function.
  - `other.push(1)`, where the object is not a router.
  - An unresolved handler name.
  - No handler at all.
- **Invalid cases**: all report `messageId: 'useLink'` with `data.method` set to `push` or `replace`.
  - Inline `router.push('/x')` gets an `addTo` suggestion. The output is `:to="'/x'"`.
  - Inline `$router.replace({ name: 'home' })` gets an `addTo` suggestion. The output is `:to="{ name: 'home' }" replace`.
  - An inline arrow `() => router.push('/x')` is reported with no suggestions.
  - Same-file handlers are reported with no suggestions: an arrow, an `async function` with `await`, and a block arrow with `return router.replace(...)`.

## Relationships
- Imports `navigationIsALink` from `scripts/eslint/navigation-is-a-link.ts`, which is the rule under test. It is cast `as never` when passed to the tester's `run` call.
- It tests only the rule's observable behavior: the message IDs `useLink` and `addTo`, the `method` data, and the suggestion output.

## Notes
- Suggestions are offered only for the inline-expression form. Arrow-wrapped inline handlers and function-referenced handlers report with `suggestions: []`.
- `$router` and `router` are both recognized as the receiver.
- The `navigationIsALink` import sits mid-file, after the tester setup.

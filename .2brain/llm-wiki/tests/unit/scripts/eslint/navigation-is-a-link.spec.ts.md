---
source: tests/unit/scripts/eslint/navigation-is-a-link.spec.ts
source_sha256: a2405fb9b41d1f8e41bce852ee75b591c4ec2e1236939cc3b4034e0d4324d30a
context_sha256: d6b3d06c29cb2fbbce34bd7029e127014e24d2366334568497cfb1951e553f9e
generated_at: 2026-12-24T23:59:57.405903+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/eslint/navigation-is-a-link.spec.ts

## Purpose
Unit tests for the custom ESLint rule `navigation-is-a-link`. The rule reports a click handler whose only job is `router.push` or `router.replace`, written inline or through a same-file function. For the inline form it suggests using `:to` instead. The spec runs the rule against `.vue` sources so that the template is parsed.

## Key elements
- **Test runner wiring**: `RuleTester.describe` and `RuleTester.it` are set to vitest's `describe` and `it`, because vitest has no globals and `RuleTester` looks for them on those statics.
- **`tester`**: a `RuleTester` configured with `vue-eslint-parser` as the parser. `@typescript-eslint/parser` handles the script, with `ecmaVersion: 'latest'` and `sourceType: 'module'`.
- **`sfc(template, script?)`**: builds a test case. It wraps the template in `<template>` and, if a script is given, in `<script setup lang="ts">`. The case uses a fixed `.vue` filename so the file is parsed as a single-file component.
- **`tester.run('navigation-is-a-link', navigationIsALink as never, {...})`**: the valid and invalid cases.

### Valid cases (no report)
- `:to` already used.
- A handler that does something else, such as `api.save()`.
- Handlers that save before navigating, whether inline or in a same-file function.
- `router.back()`, whether inline or in a same-file function.
- `other.push(1)`, where the receiver is not the router.
- An unresolved handler name.
- An element with no click handler.

### Invalid cases (`useLink` reported)
- Inline `router.push('/x')`. The error data is `method: 'push'`. There is an `addTo` suggestion with output `:to="'/x'"`.
- Inline `$router.replace({ name: 'home' })`. The error data is `method: 'replace'`. The suggestion adds `:to="{ name: 'home' }"` and a `replace` attribute.
- Arrow-wrapped inline `() => router.push('/x')`. It is reported with no suggestions.
- Same-file handlers, reported with no suggestions. These are an arrow function, an `async function` with `await router.push`, and an arrow block with `return router.replace`.

## Relationships
- Imports `navigationIsALink` from `scripts/eslint/navigation-is-a-link.ts`, the rule under test. It is cast `as never` when passed to the `RuleTester` run.

## Notes
- Suggestions are produced only for a bare inline call expression. Arrow-wrapped inline handlers and handlers resolved through same-file functions are reported with an empty `suggestions` array.
- Both `router` and `$router` receivers are recognised in the tests.

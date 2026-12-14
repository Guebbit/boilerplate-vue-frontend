---
source: tests/unit/infrastructure/http/contract-issues.spec.ts
generated_at: 2026-12-14T09:03:00.727930+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/contract-issues.spec.ts

## Purpose
Unit tests for `formatContractIssues`, the function that produces the single-line format used by every `[contract]` diagnostic (response, request and SSE-frame checks). The tests pin that format so it stays grep-able and identical wherever a payload drifts from its contract.

## Key elements
- `describe('formatContractIssues')` with two cases, both feeding real Zod `safeParse` failures into the function:
  - **Multiple issues**: a nested schema (`id: string`, `user.age: number`) given bad values yields one line per issue, indented with `  - `, using a dotted path (`id`, `user.age`) followed by the Zod message. Lines are joined with `\n`.
  - **Root-level issue**: a failure on the value itself (`z.string().safeParse(1)`) is labelled `(root)`.

## Relationships
- The dependency graph lists no neighbors for this file.
- Imports `formatContractIssues` from `@/infrastructure/http/validate.ts` (the code under test), plus `zod` to generate issue arrays and `vitest` as the test runner.

## Notes
- Assertions compare against exact Zod message text (e.g. `Invalid input: expected string, received number`), so a Zod upgrade that changes its wording would break these tests.
- Line format is `  - <path>: <message>`, with two leading spaces.

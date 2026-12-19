---
source: tests/unit/infrastructure/http/contract-issues.spec.ts
generated_at: 2026-12-19T04:40:03.923214+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/contract-issues.spec.ts

## Purpose
Unit tests for `formatContractIssues`, the function that produces the single-line format used by every `[contract]` diagnostic (response, request and SSE-frame checks). The tests check that the output stays grep-able and identical wherever a payload drifts from its schema.

## Key elements
- **`describe('formatContractIssues')`** has two cases, both built from real Zod `safeParse` failures:
  - **Multiple issues:** parses `{ id: 1, user: { age: 'x' } }` against `z.object({ id: z.string(), user: z.object({ age: z.number() }) })`. It expects one line per issue, each in the form `  - <dotted.path>: <message>`. The lines are joined with `\n`, for example `  - id: Invalid input: expected string, received number` and `  - user.age: Invalid input: expected number, received string`.
  - **Root-level issue:** parses `1` against `z.string()`. It expects the path to be shown as `(root)`: `  - (root): Invalid input: expected string, received number`.

## Relationships
- It has no graph neighbors.
- It imports `formatContractIssues` from `@/infrastructure/http/validate.ts`, the only unit under test. It uses `zod` to generate real issue objects and `vitest` as the test runner.

## Notes
- The expected strings include Zod's own message text (`Invalid input: expected X, received Y`). A change to Zod's wording would break these tests, even if `formatContractIssues` is unchanged.
- Each line starts with two spaces and `- `, and lines are separated by a bare `\n`, with no trailing newline.

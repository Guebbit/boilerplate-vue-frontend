---
source: tests/unit/infrastructure/http/contract-issues.spec.ts
generated_at: 2026-12-14T12:18:03.471304+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/contract-issues.spec.ts

## Purpose
Unit tests for `formatContractIssues`, which produces the single-line-per-issue format used by all `[contract]` diagnostics (response, request and SSE-frame checks). The tests pin down that format so diagnostics stay grep-able and identical wherever a payload drifts from its schema.

## Key elements
- `describe('formatContractIssues')` contains two tests, both feeding real zod `safeParse` failures into the formatter:
  - **Dotted path per line:** a nested schema (`id: string`, `user.age: number`) is given bad input. The output must have one line per issue, formatted `  - <dotted.path>: <message>`, with lines joined by `\n`. The expected lines are `  - id: Invalid input: expected string, received number` and `  - user.age: Invalid input: expected number, received string`.
  - **Root issues:** a top-level `z.string()` parsed with `1` has an empty path. The output must be `  - (root): Invalid input: expected string, received number`.

## Relationships
- The dependency graph lists no neighbors for this file.
- The test imports `formatContractIssues` from `@/infrastructure/http/validate.ts` (the unit under test), and uses `zod` and `vitest` as external libraries.

## Notes
- Expected strings include zod's own message text (`Invalid input: expected …, received …`). A zod upgrade that changes its wording would break these tests.
- Each line starts with two spaces and `- `.

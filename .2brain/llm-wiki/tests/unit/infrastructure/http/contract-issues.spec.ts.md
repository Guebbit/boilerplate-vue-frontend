---
source: tests/unit/infrastructure/http/contract-issues.spec.ts
source_sha256: 0af6b858975fe1d310556cb3668ef02e67e0b9d148f2dccf884a0ae94b9b01a6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:28:25.220481+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/contract-issues.spec.ts

## Purpose
Vitest unit tests for `formatContractIssues`, the formatter that produces the single-line-per-issue format used by every `[contract]` diagnostic (response, request and SSE-frame checks). The tests pin that format so it stays grep-able and identical wherever a payload drifts from its schema.

## Key elements
- `describe('formatContractIssues')` has two tests, both built from Zod `safeParse` failures:
  - **Dotted paths:** parsing `{ id: 1, user: { age: 'x' } }` against `z.object({ id: z.string(), user: z.object({ age: z.number() }) })` must give one line per issue, joined with `\n`. Each line has the form `  - <path>: <message>`, for example `  - user.age: Invalid input: expected number, received string`.
  - **Root issues:** an issue on the value itself, such as `z.string().safeParse(1)`, is labeled `(root)`: `  - (root): Invalid input: expected string, received number`.

## Relationships
- The file has no graph neighbors.
- It imports `formatContractIssues` from `@/infrastructure/http/validate.ts`, the only code under test, and uses `zod` to generate real issue arrays as input.

## Notes
- Each line is indented with two spaces and a `- ` bullet.
- The expected messages are Zod's own default texts (`Invalid input: expected …, received …`). A Zod upgrade that changes the wording would break these assertions, even if the formatter is unchanged.

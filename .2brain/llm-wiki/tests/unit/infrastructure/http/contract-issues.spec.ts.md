---
source: tests/unit/infrastructure/http/contract-issues.spec.ts
generated_at: 2026-12-15T05:31:44.259764+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/contract-issues.spec.ts

## Purpose
Unit tests for `formatContractIssues`, which produces the single-line-per-issue format used by every `[contract]` diagnostic (response, request and SSE-frame checks). Keeping one format makes the diagnostics grep-able and consistent wherever a payload drifts from its schema.

## Key elements
- `describe('formatContractIssues')` contains two tests, both of which build Zod issues from a failed `safeParse`:
  - **Dotted-path listing:** parses `{ id: 1, user: { age: 'x' } }` against `z.object({ id: z.string(), user: z.object({ age: z.number() }) })`. It expects one line per issue, joined with `\n`:
    - `  - id: Invalid input: expected string, received number`
    - `  - user.age: Invalid input: expected number, received string`
  - **Root issue:** parses `1` against `z.string()`. It expects `  - (root): Invalid input: expected string, received number`, so an issue on the value itself is named `(root)`.

## Relationships
- No graph neighbors. The file is a standalone spec.
- Its only code dependencies are the unit under test, `formatContractIssues` from `@/infrastructure/http/validate.ts`, plus the `zod` and `vitest` libraries.

## Notes
- Each line is indented with two spaces and prefixed with `- `, in the form `  - <path>: <message>`.
- The expected messages are Zod's own wording ("Invalid input: expected X, received Y"). The tests therefore depend on the installed Zod version's message text.

---
source: tests/unit/infrastructure/http/contract-issues.spec.ts
source_sha256: 0af6b858975fe1d310556cb3668ef02e67e0b9d148f2dccf884a0ae94b9b01a6
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T06:37:01.502571+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/infrastructure/http/contract-issues.spec.ts

## Purpose
Unit tests for `formatContractIssues`, which produces the single-line-per-issue format used by every `[contract]` diagnostic (response, request and SSE-frame checks). The tests pin the format so these diagnostics stay grep-able and consistent wherever a payload drifts from its schema.

## Key elements
- **`formatContractIssues` test suite** (Vitest `describe`) with two cases:
  - **Dotted-path listing:** parses `{ id: 1, user: { age: 'x' } }` against a Zod object schema. It expects one line per issue, indented with two spaces and a dash, joined by `\n`:
    - `  - id: Invalid input: expected string, received number`
    - `  - user.age: Invalid input: expected number, received string`
  - **Root issues:** parses `1` against `z.string()`. An issue on the value itself is labelled `(root)`, giving `  - (root): Invalid input: expected string, received number`.

## Relationships
- This file has no graph neighbors. It is a standalone spec that imports only `formatContractIssues` (the unit under test), plus Vitest and `zod`.
- It uses real `zod` schemas and `safeParse` to generate the issues. Nothing is mocked.

## Notes
- The expected strings include Zod's own message text ("Invalid input: expected … received …"). A change in Zod's wording would break these tests even if `formatContractIssues` is unchanged.
- Issues are read via `result.error?.issues ?? []`, after asserting `success` is false in the first test.

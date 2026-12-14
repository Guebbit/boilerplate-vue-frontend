---
source: tests/unit/scripts/contracts/shared-rules-render.spec.ts
source_sha256: 928c0188d86b9269b6d7cbc28d4585e37b6ed5ff9a444f52470be302ade00810
context_sha256: d3ec0c195712742b8792b2466bc7658e28c12cf8aa84bfdc16335d04278c478b
generated_at: 2026-12-14T09:15:43.163249+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/contracts/shared-rules-render.spec.ts

## Purpose
Vitest unit tests for the pure rendering half of the shared-rules generator (`scripts/contracts/shared-rules/render.ts`). They check that the two export shapes, `keyed-list` and `verbatim`, produce the expected generated TypeScript text, and that bad input is rejected.

## Key elements
- `spec` — a `GenerateSpec` fixture with a placeholder output path and two exports: `names` (`keyed-list`) and `limits` (`verbatim`).
- `describe('deriveKey')` — checks that `deriveKey('security.api_key.revoked')` returns `SECURITY_API_KEY_REVOKED`, i.e. uppercased with dots turned into underscores.
- `describe('renderGenerated')` — calls `renderGenerated` once with a placeholder source name, the `spec` fixture and inline data, then asserts on the output string:
  - The header names the source in a do-not-edit notice that mentions `npm run regenerate`.
  - A keyed list becomes an `as const` object. A one-line description gets a single-line docblock (`/** First. */`). A multi-line description gets a multi-line docblock. Keys come from `deriveKey` (`A_B: "a.b"`).
  - A verbatim field is dumped as `export const limits = {…}`. Long integers are grouped with underscores (`300_000`). Strings are left alone (`"x 12345"` is not regrouped).
  - A missing field throws an error matching `` `limits` ``.
  - Two values that derive the same key (`a.b` and `a_b`) throw an error matching `same key`.

## Relationships
- Imports `deriveKey` and `renderGenerated` from `scripts/contracts/shared-rules/render.ts`, the code under test.
- Imports the `GenerateSpec` type from `scripts/contracts/shared-rules/generate-spec.ts` to type the fixture. This is a type-only import.
- The header comment says the shapes match what the backend's renderer writes.

## Notes
- Tests only the pure rendering functions. No files are read or written.
- The output path and source name in the fixtures are placeholders, not real files.
- Assertions are substring checks (`toContain`) on the output, including exact whitespace such as the 4-space indent and `\n     * ` docblock lines. Formatting changes in `render.ts` will break them.

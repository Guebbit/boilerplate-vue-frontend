---
source: tests/unit/scripts/e2e/contract-mismatch.spec.ts
source_sha256: d7e2f56e275a9eb91670165b8b0fb042e1f4028477a5da16c0aa80b54750dab9
context_sha256: 43a5d8cc87040982bc27098c282cbf566ff4aa0b75e541cde1f133d349c50e6f
generated_at: 2026-12-14T09:16:58.773579+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/contract-mismatch.spec.ts

## Purpose
Vitest unit tests for `isContractMismatch`, the predicate behind the Cypress `[contract]` hook. The tests guard against both failure modes: a false positive would fail an innocent test, and a false negative would let API contract drift through silently.

## Key elements
- `DIAGNOSTIC`: a sample message in the format `validate.ts` logs: `[contract] response for GET /account does not match the OpenAPI schema:` followed by a field list (`- id: Required`).
- `describe('isContractMismatch')`: the test suite, with four cases. Each passes an array of `console.error` arguments to the predicate:
  - A string argument containing the contract diagnostic returns `true`.
  - An unrelated error string (`TypeError: x is undefined`) returns `false`.
  - A `[contract]` line that does not say the response does not match (e.g. `no response schema mapped for GET /x — skipping validation`) returns `false`.
  - A call whose first argument is not a string returns `false`. This covers an `Error` object wrapping the diagnostic, and an empty argument list.

## Relationships
- Imports `isContractMismatch` from `scripts/e2e/contract-mismatch.ts`, the only unit under test. It takes an argument list and returns a boolean.

## Notes
- Matching is based on the message text. A `[contract]` prefix alone is not enough, since the "skipping validation" line must not match.
- Only a string first argument is considered. An `Error` carrying the same text does not match.

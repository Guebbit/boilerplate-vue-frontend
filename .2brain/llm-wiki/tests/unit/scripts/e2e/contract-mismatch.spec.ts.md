---
source: tests/unit/scripts/e2e/contract-mismatch.spec.ts
source_sha256: d7e2f56e275a9eb91670165b8b0fb042e1f4028477a5da16c0aa80b54750dab9
context_sha256: 43a5d8cc87040982bc27098c282cbf566ff4aa0b75e541cde1f133d349c50e6f
generated_at: 2026-12-14T12:32:48.297926+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/contract-mismatch.spec.ts

## Purpose
Vitest unit tests for `isContractMismatch`, the predicate behind the Cypress `[contract]` hook. The header comment states the stakes: a false positive fails an innocent test, and a false negative lets contract drift through silently.

## Key elements
- `DIAGNOSTIC` — a sample message in the format `validate.ts` logs: `[contract] response for GET /account does not match the OpenAPI schema:` followed by a field list (`  - id: Required`).
- `describe('isContractMismatch')` — four cases. Each passes an array of `console.error` arguments to the predicate.
  - Returns `true` for the contract diagnostic.
  - Returns `false` for an unrelated error string (`TypeError: x is undefined`).
  - Returns `false` for a `[contract]` line that doesn't say the response does not match. The example is `no response schema mapped for GET /x — skipping validation`.
  - Returns `false` when the first argument isn't a string. This covers an `Error` object whose message is the diagnostic, and an empty argument list.

## Relationships
- Imports `isContractMismatch` from `scripts/e2e/contract-mismatch.ts`, the only module under test.

## Notes
- The predicate looks at the first argument of the call only. The `Error` case shows that a non-string first argument is not matched, even when its message contains the diagnostic text.
- A line that starts with `[contract]` is not enough to match. The tests treat "does not match" wording as required.

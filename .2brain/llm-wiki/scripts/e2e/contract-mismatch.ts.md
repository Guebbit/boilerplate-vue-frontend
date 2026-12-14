---
source: scripts/e2e/contract-mismatch.ts
source_sha256: 5168df73da642499b75c903e64d99a3eb17296a88dafaa30ba23b4ea6b94a0cf
context_sha256: 04d249503e8b841c3e9fa81e05ddf945b21e2eccdff4cdbc33090aa470bb5b7a
generated_at: 2026-12-14T07:46:45.327023+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/contract-mismatch.ts

## Purpose
Holds the pure predicate that decides whether a single `console.error` call is the app's contract-mismatch diagnostic. The global Cypress hook in `tests/support/e2e/commands.ts` uses it to turn that line into a failed test. It has no Cypress or window dependency, so unit tests can cover the cases directly.

## Key elements
- `isContractMismatch(parameters: unknown[]): boolean`: the only export. It reads only the first argument of the console call. It returns a positive result only if that argument is a string that contains both `[contract]` and `CONTRACT_MISMATCH_TEXT`.

## Relationships
- Imports `CONTRACT_MISMATCH_TEXT` from `src/infrastructure/http/contract-mismatch-text.ts`. That constant is the shared text the app emits and this predicate matches.
- `tests/support/e2e/commands.ts` is the consumer. Its global Cypress hook applies this check to console calls and fails the test on a match.
- `tests/unit/scripts/e2e/contract-mismatch.spec.ts` is the unit test that pins the predicate's cases.

## Notes
- Both conditions are required. The `[contract]` check keeps unrelated errors out of scope. The `CONTRACT_MISMATCH_TEXT` check means other `[contract]` notes never fail a test.
- Non-string first arguments, such as `Error` objects, do not match. Later arguments are ignored.

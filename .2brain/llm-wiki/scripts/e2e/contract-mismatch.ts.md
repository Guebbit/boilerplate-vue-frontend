---
source: scripts/e2e/contract-mismatch.ts
source_sha256: 5168df73da642499b75c903e64d99a3eb17296a88dafaa30ba23b4ea6b94a0cf
context_sha256: 04d249503e8b841c3e9fa81e05ddf945b21e2eccdff4cdbc33090aa470bb5b7a
generated_at: 2026-12-14T09:34:25.014456+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/contract-mismatch.ts

## Purpose
Holds the pure predicate that decides whether a single `console.error` call is the app's contract-mismatch diagnostic. The global Cypress hook turns that line into a failed test. The file has no Cypress or `window` dependency, so a unit test can cover the edge cases directly.

## Key elements
- `isContractMismatch(parameters: unknown[]): boolean`: the only export. It reads only the first argument of the console call and is a contract mismatch only when both of these hold:
  - the argument is a string containing `[contract]`;
  - the string also contains `CONTRACT_MISMATCH_TEXT`.

## Relationships
- Imports `CONTRACT_MISMATCH_TEXT` from `src/infrastructure/http/contract-mismatch-text.ts`. That is the shared text the app emits, and the predicate matches against it.
- `tests/support/e2e/commands.ts` is the global Cypress hook that, per the file's doc comment, fails a test on the line this predicate identifies.
- `tests/unit/scripts/e2e/contract-mismatch.spec.ts` is the unit test that pins the predicate's cases.

## Notes
- Both conditions are required. `[contract]` alone is not enough, so other `[contract]` notes never fail a test. The mismatch text alone is also not enough, so errors without the `[contract]` marker are ignored.
- A non-string first argument, such as an `Error` object, does not count as a mismatch. Arguments after the first are ignored.

---
source: tests/unit/scripts/mutation/mutate-scope.spec.ts
generated_at: 2026-12-19T04:47:33.436823+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/mutate-scope.spec.ts

## Purpose
Unit tests for the two pure helpers in `scripts/mutation/mutate-scope.ts`. These decide whether a path falls inside Stryker's `mutate` scope, and which diff-changed files are also in that scope. The file's header says `run-diff.ts`'s CLI wrapper uses the result to pick files for `--mutate`, and that the CLI stays a thin, untested wrapper while these tests cover the logic.

## Key elements
- `PATTERNS`: a small stand-in for `stryker.config.json`'s `mutate` array. It has include globs for `src/infrastructure/**`, `src/ui/dialog.ts`, `src/kernel/**` and `src/modules/*/**/*.ts`. It also has negated globs that exclude `src/modules/*/index.ts` and `src/modules/*/tests/**`.
- `describe('isMutable')` checks that:
  - module, infrastructure and kernel files are accepted;
  - a module barrel (`index.ts`) and a module test file are rejected even though the include globs match them;
  - one named file in a folder (`src/ui/dialog.ts`) is accepted but a neighbouring file in the same folder is not;
  - files that no include glob covers (such as `src/types/rate-limit-budget.ts`) are rejected.
- `describe('changedMutable')` checks that:
  - the result is only the files named by both the changed list and the mutable list. A changed file that is excluded (a barrel) or not in the list (a doc) is dropped.
  - the result is `[]` when the two lists share no file.

## Relationships
- Imports `isMutable` and `changedMutable` from `scripts/mutation/mutate-scope.ts`, the only module under test. It uses no mocks.

## Notes
- `changedMutable` takes the already-computed mutable file list as its second argument (the test names it `mutable`). It does not take patterns.
- A comment in the test says a changed file missing from the mutable list can mean two different things: it was deleted since (so `mutableFiles()` never walked it), or Stryker's globs exclude it. The test keeps the two cases apart.

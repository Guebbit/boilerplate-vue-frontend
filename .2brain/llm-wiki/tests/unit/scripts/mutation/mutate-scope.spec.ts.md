---
source: tests/unit/scripts/mutation/mutate-scope.spec.ts
source_sha256: a32f4f4c1e4835a8a28f101deb755c1b2e00a739a00aa4c42dda55f5673a2ac4
context_sha256: a63ccaa96fad492a67dd37a0f6912ac9e2f8b35ddf9fa469a194b78d2a0647fa
generated_at: 2026-12-24T04:29:05.580731+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/mutate-scope.spec.ts

## Purpose
Unit tests for `scripts/mutation/mutate-scope.ts`. The module decides whether a path falls inside Stryker's `mutate` scope. It also computes the intersection of a git diff with that scope, which the CLI wrapper passes to `--mutate`. The tests exercise pure input/output logic only. The CLI itself stays a thin, untested wrapper.

## Key elements
- `PATTERNS`: a small stand-in for the `mutate` array in `stryker.config.json`. It has include globs for `src/infrastructure/**`, `src/ui/dialog.ts`, `src/kernel/**` and `src/modules/*/**`. It has negated globs for `src/modules/*/index.ts` and `src/modules/*/tests/**`.
- `describe('isMutable')` covers these cases:
  - A module file matched by the include globs is accepted.
  - Infrastructure and kernel files are accepted.
  - A module barrel (`index.ts`) and a module test file are excluded, even though the include globs would match them.
  - A single named file (`src/ui/dialog.ts`) is accepted, but a neighbouring file in the same folder is not.
  - Files that no include glob covers (such as a file under `src/types/` or a top-level file under `src/`) are rejected.
- `describe('changedMutable')` covers these cases:
  - Given a changed-file list and a mutable-file list, only files present in both are returned.
  - It returns `[]` when the two lists share no file.

## Relationships
- Imports `isMutable` and `changedMutable` from `scripts/mutation/mutate-scope.ts`, the only module under test.

## Notes
- `changedMutable` takes the changed files and a `mutable` list. The test comment refers to `mutableFiles()` as the source of that list. A changed file can be missing from it for two reasons: the file was deleted since the diff, or Stryker's own globs exclude it. The test keeps these two cases apart.
- The tests use a hand-sized pattern list, not the real `stryker.config.json`. They therefore will not catch drift in the real config.

---
source: tests/unit/scripts/mutation/mutate-scope.spec.ts
source_sha256: a32f4f4c1e4835a8a28f101deb755c1b2e00a739a00aa4c42dda55f5673a2ac4
context_sha256: a63ccaa96fad492a67dd37a0f6912ac9e2f8b35ddf9fa469a194b78d2a0647fa
generated_at: 2026-12-19T06:45:48.993310+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/mutation/mutate-scope.spec.ts

## Purpose
Unit tests for the pure helpers in `scripts/mutation/mutate-scope.ts`. They check whether a path falls inside Stryker's `mutate` scope, and how a git diff is intersected with that scope before the files are passed to `--mutate`. The helpers are pure input/output, so the CLI wrapper (`run-diff.ts`) stays thin and untested. The file sits next to `waves.spec.ts` and follows the same approach.

## Key elements
- **`PATTERNS`**: a small stand-in for `stryker.config.json`'s `mutate` array. It has include globs for `src/infrastructure/**`, `src/kernel/**`, `src/modules/*/**` and the single file `src/ui/dialog.ts`. It also has two negated globs, `!src/modules/*/index.ts` and `!src/modules/*/tests/**`.
- **`isMutable` tests**:
  - Accepts module, infrastructure and kernel files.
  - Rejects a module barrel (`index.ts`) and a module `tests/` file, even though the include glob would otherwise match them.
  - Accepts the named file `src/ui/dialog.ts` but not a neighbouring file in the same folder.
  - Rejects files no include glob covers, such as ones under `src/types/` and a top-level `src/` file.
- **`changedMutable` tests**:
  - Keeps only the files that appear in both the changed list and the mutable list.
  - Returns `[]` when the two lists share no file.

## Relationships
- Imports `isMutable` and `changedMutable` from `scripts/mutation/mutate-scope.ts`, which is the only module under test.
- `isMutable(path, patterns)` takes the glob patterns as an argument, and `changedMutable(changed, mutable)` takes a changed-file list and a mutable-file list. The tests supply both as literals.

## Notes
- The `changedMutable` test comments that a changed file missing from the mutable list has two possible causes. It may have been deleted since the diff, so `mutableFiles()` never walked it. Or it may be excluded by Stryker's own globs. The test includes a module barrel and a `docs/` markdown file as dropped entries.
- The `mutable` list is a precomputed input here, and the tests don't exercise `mutableFiles()` itself.

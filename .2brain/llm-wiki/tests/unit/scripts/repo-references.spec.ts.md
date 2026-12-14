---
source: tests/unit/scripts/repo-references.spec.ts
source_sha256: 03628c142df9e975aed9cbe9f95088ddca952da8b43cdf26617345eef4177e24
context_sha256: d7f9fbac2d56d09025a30663f18d9ded24b531aadf24eaebbedf7793d362c595
generated_at: 2026-12-14T09:24:59.647974+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/repo-references.spec.ts

## Purpose
Vitest unit tests for `trackedTargets` and `allowed` from `scripts/docs/repo-references.ts`. That module defines the tracked-file set that documentation reference checks resolve citations against. The tests pin down what a citation may resolve to and which paths a clean checkout may legitimately lack.

## Key elements
- **`trackedTargets` suite**: builds a throwaway git repo in an OS temp dir for each test. It runs `git init`, writes two empty fixture files (a source file under `src/` and a `.2brain` mirror page for a different, nonexistent source file), and stages them with `git add .`. It never commits. Cleanup removes the temp dir. Cases:
  - A tracked source file is in `targets`.
  - A `.2brain` mirror page does not make the mirrored source path (with `.md` appended) or its bare filename resolve when the source file itself is gone.
  - A file deleted from the working tree but not yet staged is not in `targets`.
  - `.2brain` is not in `roots`.
- **`allowed` suite**: pure-function checks.
  - A generated file is accepted whichever tail of its path is spelled. Both a bare `*.generated.ts` filename and the same name under a `src/infrastructure/` path pass.
  - A directory leading to an allowlisted prefix is accepted. `reports` and `reports/mutation` pass.
  - A path that is neither allowlisted nor on the way to one is refused (a nonexistent `src/` file returns false).
- **`run`**: a promisified `execFile`, used to invoke git without blocking the event loop.

## Relationships
- `scripts/docs/repo-references.ts`: the module under test. The spec uses its `trackedTargets(root)`, which returns `{ targets, roots }`, and its `allowed(path)`.
- `scripts/git-base.ts`: supplies `gitEnvironment()`, which the spec passes as `env` to every git invocation in the scratch repo.

## Notes
- The "deleted but not yet staged" case expects `trackedTargets` to drop the file even though it is still in the git index. That implies it checks the working tree as well as the index. The spec does not show how.
- Only the index is populated, because the setup comment says `ls-files` lists the index and no commit is needed.

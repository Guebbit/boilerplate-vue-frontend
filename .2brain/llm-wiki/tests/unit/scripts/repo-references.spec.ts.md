---
source: tests/unit/scripts/repo-references.spec.ts
source_sha256: 03628c142df9e975aed9cbe9f95088ddca952da8b43cdf26617345eef4177e24
context_sha256: d7f9fbac2d56d09025a30663f18d9ded24b531aadf24eaebbedf7793d362c595
generated_at: 2026-12-14T12:41:09.153352+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/repo-references.spec.ts

## Purpose
Vitest unit tests for `trackedTargets` and `allowed` from `scripts/docs/repo-references.ts`, the tracked-file set that documentation reference checks resolve citations against. The tests pin down what a citation may resolve to and which paths a clean checkout is allowed to lack.

## Key elements
- **`run`**: `promisify(execFile)`, used to run git without blocking the event loop.
- **`describe('trackedTargets')`**: builds a scratch git repo in an OS temp dir for each test.
  - `beforeEach` runs `git init`, creates two empty fixture files (a regular source file under `src/` and a `.2brain` wiki mirror page for a source file that does not exist), then runs `git add .`. Nothing is committed, because `ls-files` reads the index.
  - `afterEach` removes the temp dir.
  - Cases:
    - A tracked source file resolves.
    - A `.2brain` mirror page does not vouch for a missing source. Neither the mirror's path with the `.2brain/llm-wiki/` prefix stripped nor its bare file name is a target.
    - A file deleted from the working tree but not yet staged does not resolve.
    - `.2brain` is not in `roots`.
- **`describe('allowed')`**: checks `allowed` directly, with no repo.
  - A generated file is accepted whether written as a bare file name or as a full path.
  - A directory leading to an allowlisted prefix is accepted (`reports`, `reports/mutation`).
  - A path that is neither allowlisted nor on the way to one is refused.

## Relationships
- **`scripts/docs/repo-references.ts`**: the module under test. `trackedTargets(root)` returns an object with `targets` and `roots` sets, and `allowed(path)` returns a boolean.
- **`scripts/git-base.ts`**: supplies `gitEnvironment()`, the env passed to the setup `git init` and `git add` calls.

## Notes
- The tests rely on the staged index, not commits. A file removed from disk but still staged is the "deleted but not yet staged" scenario.
- The `.2brain` fixture exists to show that wiki mirror pages are excluded from both `targets` and `roots`.
- All fixture paths are synthetic and exist only inside the temporary repo, not in this repository.

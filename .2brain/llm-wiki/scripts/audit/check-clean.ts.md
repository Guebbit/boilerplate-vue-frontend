---
source: scripts/audit/check-clean.ts
source_sha256: b78cf0d6ff9ce8448a20213a1fc776fa4a241e06ee95e77c31127db6158ded2d
context_sha256: a8ebaebbeca8bf0ca060c9d7efa5ab7d1d64f84b076f2075e0eb1b12eddb85d2
generated_at: 2026-12-19T04:20:27.329701+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/check-clean.ts

## Purpose
The audit "tripwire" (rule 6 in `scripts/audit/RULES.md`). It snapshots the git state of one or more repos before an audit and compares it afterward, reporting anything changed outside the audit's own run folder. It lives apart from the CLI wrapper so its unit test can import it without executing it.

## Key elements
- `RepoSnapshot`: a record of string arrays with keys `head`, `refs`, `stash`, `status`, `index` and `content`. Each entry is one output line.
- `VIEWS` (internal): the git arguments for each view. These are `rev-parse HEAD`, `for-each-ref`, `stash list`, `status --porcelain=v2 --ignored` and `ls-files -s`.
- `git` (internal): runs git through `execFileSync` with a 256 MiB buffer and returns the non-empty lines. It sets `GIT_OPTIONAL_LOCKS=0` so `git status` doesn't take the index lock.
- `GUARDED_OUTPUTS` (internal): pathspecs for gitignored outputs an audit must not rewrite. They are `openapi.yaml`, `asyncapi*.yaml`, `*.generated.ts` under `src` and `tests`, `contracts/rest.generated`, `reports`, `tmp/reports` and `.work`.
- `hashContent` (internal): returns `<sha256> <path>` rows for the guarded ignored files, every untracked file and every tracked file modified in the work tree. A missing file is hashed as `missing`. This catches edits to files that were already dirty.
- `snapshotRepo(repo)`: builds a full `RepoSnapshot`.
- `diffSnapshots(before, after, folder)`: returns `- view: line` and `+ view: line` rows for lines present in only one snapshot. It drops rows that refer to the run folder, its parents or its children.
- `snapshotFile(runFolder, root)`: returns the path `.tripwire.<basename>-<8-char sha256 of root>.json` inside the run folder. The hash stops two worktrees with the same basename (e.g. `slot-4`) from overwriting each other's snapshot.
- `main(argv)`: the entry point. It takes `snapshot|compare <run-folder> [--repo <path>...]`, and the current directory (`.`) is always included as a repo.

## Relationships
- `run-check-clean.ts` is the executable wrapper that calls `main` and uses its exit code.
- `../git-base` supplies `gitEnvironment()`, the base environment for every git call.
- `tests/unit/scripts/audit/check-clean.spec.ts` unit-tests the exported functions.

## Notes
- Exit codes: `0` for a snapshot or a clean compare, `1` when differences are found, and `2` for bad usage. The usage check also fails if the run folder resolves to the current directory.
- `compare` reports a missing snapshot file as a difference, so it exits `1`.
- `status --ignored` shows an ignored folder as a single entry, so changes inside it are visible only through the content hashes of the `GUARDED_OUTPUTS` paths.
- The comment says the file has "twin copies" in two repos, so the guarded list is shared and paths a repo lacks match nothing.
- `isInsideRunFolder` takes the last space-separated token of each row as the path. Paths containing spaces may therefore be matched incorrectly.

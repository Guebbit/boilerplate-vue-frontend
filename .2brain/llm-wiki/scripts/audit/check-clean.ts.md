---
source: scripts/audit/check-clean.ts
source_sha256: b78cf0d6ff9ce8448a20213a1fc776fa4a241e06ee95e77c31127db6158ded2d
context_sha256: 5aa5d7c1988e2cd53b7f19f4c308154bac1a69dc4f4f536a9ba6c34e4fe44000
generated_at: 2026-12-14T07:37:31.465474+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/check-clean.ts

## Purpose
The audit "tripwire" (rule 6 of `scripts/audit/RULES.md`). It takes a snapshot of one or more git repos before an audit and compares it afterwards, reporting anything written outside the audit's own run folder. It lives apart from the CLI wrapper so its unit test can import it without executing it.

## Key elements
- `RepoSnapshot`: a record of string-line arrays with the keys `head`, `refs`, `stash`, `status`, `index` and `content`.
- `VIEWS` (internal): the git commands behind each non-content view: `rev-parse HEAD`, `for-each-ref`, `stash list`, `status --porcelain=v2 --ignored`, `ls-files -s`.
- `git(repo, args)` (internal): runs git with a 256 MiB output buffer and returns the non-empty output lines. It sets `GIT_OPTIONAL_LOCKS=0` so the check never takes the index lock.
- `GUARDED_OUTPUTS` (internal): pathspecs for gitignored generated outputs that an audit must not rewrite, such as `openapi.yaml`, `asyncapi*.yaml`, `*.generated.ts`, `reports`, `tmp/reports` and `.work`.
- `hashContent(repo)` (internal): returns `<sha256> <path>` rows for guarded ignored files, all untracked files and all modified tracked files. A missing file is hashed as `missing`. This catches edits that the git views cannot see.
- `snapshotRepo(repo)` (exported): builds a full `RepoSnapshot`.
- `diffSnapshots(before, after, folder)` (exported): returns `- view: line` and `+ view: line` rows for lines present in only one snapshot. It drops rows that concern the run folder.
- `isInsideRunFolder` (internal): treats a line as inside the run folder if its last space-separated token equals the folder, is a parent of it, or is a child of it.
- `snapshotFile(runFolder, root)` (exported): returns the path `.tripwire.<basename>-<8-char sha256 of root>.json` inside the run folder.
- `main(argv)` (exported): parses `(snapshot|compare) <run-folder> [--repo <path>...]` and returns an exit code.

## Relationships
- `scripts/audit/run-check-clean.ts` is the executable wrapper. It documents usage and exit codes and presumably calls `main`.
- `scripts/git-base.ts` provides `gitEnvironment()`, which supplies the base environment for every git call.
- `tests/unit/scripts/audit/check-clean.spec.ts` unit-tests the exported functions.
- `scripts/lighthouse/summary.ts` and `src/ui/organisms/FormCard.vue` have no visible interaction in this file.

## Notes
- Exit codes: `0` for a snapshot taken or a clean compare, `1` for changes found, `2` for bad usage. A missing snapshot is reported as a change, so compare then exits `1`.
- The current directory (`.`) is always included as a repo, and each `--repo` adds another.
- Snapshot filenames include a hash of the full repo path because backend and frontend worktrees can share a basename (for example `slot-4`) and would otherwise overwrite each other's snapshot.
- `git status --ignored` lists an ignored folder as a single entry, which is why `GUARDED_OUTPUTS` are hashed by content.
- Hashing the content of files that were already dirty means a second edit to such a file is still detected.
- The comment says the twin copies of this file are identical across two repos.

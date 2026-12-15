---
source: scripts/audit/check-clean.ts
source_sha256: b78cf0d6ff9ce8448a20213a1fc776fa4a241e06ee95e77c31127db6158ded2d
context_sha256: 5aa5d7c1988e2cd53b7f19f4c308154bac1a69dc4f4f536a9ba6c34e4fe44000
generated_at: 2026-12-14T09:25:20.303580+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/audit/check-clean.ts

## Purpose
The audit "tripwire" (rule 6 in `scripts/audit/RULES.md`). It snapshots the git state and file contents of one or more repos before an audit, then compares afterwards to report anything written outside the audit's own run folder. It is kept separate from its CLI wrapper so the unit test can import it without executing it.

## Key elements
- `RepoSnapshot`: record with keys `head`, `refs`, `stash`, `status`, `index`, `content`; each is a list of output lines.
- `VIEWS`: the git commands behind each view (`rev-parse HEAD`, `for-each-ref`, `stash list`, `status --porcelain=v2 --ignored`, `ls-files -s`). `content` is hashed separately.
- `git(repo, args)`: runs git via `execFileSync` with a 256 MiB output buffer and `GIT_OPTIONAL_LOCKS=0`, so the check never takes the index lock. Returns non-empty lines.
- `GUARDED_OUTPUTS`: pathspecs for gitignored outputs an audit must not rewrite (`openapi.yaml`, `asyncapi*.yaml`, `*.generated.ts` under `src`/`tests`, `contracts/rest.generated`, `reports`, `tmp/reports`, `.work`).
- `hashContent(repo)`: emits `<sha256> <path>` rows for guarded ignored files, all untracked files, and tracked files modified in the work tree. A missing file is hashed as `missing`.
- `snapshotRepo(repo)` (exported): builds a full `RepoSnapshot`.
- `isInsideRunFolder(line, folder)`: true if the last space-separated token of a line is the run folder, or an ancestor or descendant of it.
- `diffSnapshots(before, after, folder)` (exported): returns `- view: line` / `+ view: line` rows for lines present in only one snapshot, skipping rows inside the run folder.
- `repoRoot(repo)`: resolves the repo's top-level via `git rev-parse --show-toplevel`.
- `snapshotFile(runFolder, root)` (exported): path `.tripwire.<basename>-<8-char sha256 of root>.json` inside the run folder.
- `parseArguments(argv)`: reads `<mode> <run-folder> [--repo <path>...]`. The current directory `.` is always included as a repo.
- `main(argv)` (exported): runs `snapshot` or `compare` mode and returns an exit code.

## Relationships
- `scripts/audit/run-check-clean.ts`: the executable wrapper that calls `main`. The usage and exit codes are documented there.
- `scripts/git-base.ts`: provides `gitEnvironment()`, the base environment for every git call.
- `tests/unit/scripts/audit/check-clean.spec.ts`: unit-tests the exports of this module.
- `scripts/lighthouse/summary.ts` and `src/ui/organisms/FormCard.vue`: no interaction is visible in this file.

## Notes
- Exit codes from `main`: `0` for a snapshot taken or a clean compare, `1` when changes are found, `2` for bad usage. Bad usage means an unknown mode, or a run folder equal to the current directory.
- A missing snapshot at compare time is reported as a change, which makes the exit code 1.
- `status --ignored` collapses an ignored folder into one entry, so changes inside it are invisible to git. That is why `GUARDED_OUTPUTS` are hashed by content.
- Hashing content catches a second edit to a file that was already dirty, since the hash changes.
- The snapshot filename includes a hash of the full root path because backend and frontend worktrees of the same slot share a basename (e.g. `slot-4`) and would overwrite each other's snapshot.
- Per the comment, the guarded list is shared between both repos (twin copies of this file are identical). A path a repo lacks matches nothing.

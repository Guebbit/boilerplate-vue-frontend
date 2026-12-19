---
source: scripts/testing/pull-artifact.ts
source_sha256: e58b70c6f1268920c36231d79c7558a6a01170a2682f866ba89a2a12d26caf1a
context_sha256: 32a9bf42c4f321a389f728d2db0edee2fe14cb03951d9db0873f6dfbb53696af
generated_at: 2026-12-19T04:29:46.735898+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/pull-artifact.ts

## Purpose
Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies chosen files from it into the local repo. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI (`gh`) to be logged in.

## Key elements
- `PulledFile` (exported interface): one file to copy. `inArtifact` is its path inside the artifact. `target` is where to write it, relative to the repo root, and missing folders are created.
- `pullArtifact(artifact, log)` (exported): the entry point. `artifact` is `{ name, files }` and `log` is a tag for the console message.
  - It lists artifacts by name and picks one with `newestArtifact`.
  - It throws `no unexpired <name> artifact from a run on main` if none qualifies.
  - It then downloads and copies the files, and logs `[log] targets ← run <id> (<created_at>).`
- `listArtifacts` (internal): calls `gh api repos/{owner}/{repo}/actions/artifacts?name=…&per_page=100`. `gh` fills in the owner and repo from the checkout's remote. It parses the JSON and returns `artifacts`.
- `download` (internal): runs `gh run download <runId> --name <name> --dir <directory>`.
- `copyInto` (internal): builds a copier that creates the target's directory and then copies the file from the download folder.
- `downloadAndCopy` (internal): creates a temp directory in the OS temp dir and downloads into it. It copies all files in parallel, then removes the temp directory whether or not the copy succeeded.

## Relationships
- `./github-artifacts` supplies the `GitHubArtifact` type and `newestArtifact`, which decides which artifact is chosen. The "unexpired" and "run on `main`" filtering is implied by the error message, and its implementation is in that module.
- The neighbors `scripts/mutation/pull-report.ts` and `scripts/lighthouse/pull-baseline.ts` match the "`pull-*` scripts" described in the header. `scripts/mutation/ci/cli.ts` is also listed as a neighbor. This file doesn't show how any of them use it.

## Notes
- `run` is `promisify(execFile)`. Arguments are passed as a list and never go through a shell.
- `per_page=100` is the endpoint's page maximum and is the only page fetched.
- The temp directory is removed in a `finally`, but if a copy fails, the error still propagates.

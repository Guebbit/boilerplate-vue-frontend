---
source: scripts/testing/pull-artifact.ts
source_sha256: d2bff7b797e1f2bc1a3933fd67baff3e1377c1508d02cf9267a685bef859bda0
context_sha256: 32a9bf42c4f321a389f728d2db0edee2fe14cb03951d9db0873f6dfbb53696af
generated_at: 2026-12-29T05:04:36.089812+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/pull-artifact.ts

## Purpose
Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies selected files from it into the working tree. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI (`gh`), logged in with `gh auth login`.

## Key elements
- `PulledFile` (exported interface): one file to copy. `inArtifact` is its path inside the artifact. `target` is where to write it, relative to the repo root.
- `pullArtifact(artifact, log)` (exported): the entry point.
  - It lists artifacts by name and picks one with `newestArtifact`. It downloads that artifact's run, copies the files out, and logs `[log] targets ← run <id> (<created_at>).`
  - It throws if no unexpired artifact from a run on this repository's own `main` exists. It also throws if GitHub can't be reached.
- `listArtifacts(name)` (internal): calls `gh api repos/{owner}/{repo}/actions/artifacts?name=…&per_page=100`. `gh` fills in `{owner}/{repo}` from the checkout's remote. It parses the JSON into `GitHubArtifact[]`.
- `download(runId, name, directory)` (internal): runs `gh run download <runId> --name <name> --dir <directory>`.
- `copyInto(directory)` (internal): returns a copier that creates the target's folder recursively, then copies the file.
- `downloadAndCopy(runId, artifact)` (internal): creates a temp directory under the OS tmpdir, downloads into it, and copies all files in parallel. It removes the temp directory afterwards, including on failure.

## Relationships
- Imports `newestArtifact` and the `GitHubArtifact` type from `./github-artifacts`. That module decides which listed artifact counts as the newest valid one.
- The neighbors `scripts/mutation/pull-report.ts` and `scripts/lighthouse/pull-baseline.ts` are the `pull-*` scripts this one serves. They would call `pullArtifact` with their artifact name and file mappings. `scripts/mutation/ci/cli.ts` is also related through the dependency graph. The file content doesn't show how these callers use it.

## Notes
- `gh` is invoked through `execFile` with an argument list, never through a shell.
- Only the 100 most recent matching artifacts are listed, which the source describes as months of scheduled runs.
- Files are copied in parallel with `Promise.all`. The scratch directory is removed whether or not the copy succeeds.
- The run's `main`-branch and expiry filtering lives in `newestArtifact`, not in this file.

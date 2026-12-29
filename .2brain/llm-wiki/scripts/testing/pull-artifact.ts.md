---
source: scripts/testing/pull-artifact.ts
source_sha256: d2bff7b797e1f2bc1a3933fd67baff3e1377c1508d02cf9267a685bef859bda0
context_sha256: 32a9bf42c4f321a389f728d2db0edee2fe14cb03951d9db0873f6dfbb53696af
generated_at: 2026-12-29T05:48:58.202629+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/pull-artifact.ts

## Purpose
Downloads the newest artifact uploaded by a scheduled GitHub Actions run and copies selected files from it into the local repo. Scheduled runs have no write access, so they upload their results as artifacts instead of committing them. This file is the GitHub half of the `pull-*` scripts. It requires the GitHub CLI to be logged in (`gh auth login`).

## Key elements
- `PulledFile` (exported interface): one file to copy. `inArtifact` is its path inside the artifact. `target` is its destination relative to the repo root, and missing folders are created.
- `pullArtifact(artifact, log)` (exported): the entry point. `artifact` is `{ name, files }`, and `log` is the tag used in the console message.
  - It lists artifacts by name, picks one with `newestArtifact`, and downloads that artifact's run.
  - It copies the files out and logs `[log] targets ← run <id> (<created_at>).`
  - It throws if no unexpired artifact from a run on this repository's own `main` exists. It also throws if GitHub can't be reached.
- `listArtifacts` (internal): runs `gh api repos/{owner}/{repo}/actions/artifacts?name=…&per_page=100`. `gh` fills in owner and repo from the current checkout's remote. 100 is the endpoint's page maximum.
- `download` (internal): runs `gh run download <runId> --name <name> --dir <dir>`.
- `copyInto` (internal): builds a copier that creates the target's parent folder and then copies the file.
- `downloadAndCopy` (internal): downloads into a `mkdtemp` folder under the OS temp dir, copies all files in parallel, and removes the folder in a `finally` step.

## Relationships
- Uses `newestArtifact` and the `GitHubArtifact` type from `./github-artifacts` to choose among the listed artifacts. That choice supplies `workflow_run.id` and `created_at`.
- The neighbors `scripts/mutation/pull-report.ts` and `scripts/lighthouse/pull-baseline.ts` are the other `pull-*` scripts and presumably call `pullArtifact` with their artifact name and files. `scripts/mutation/ci/cli.ts` is also listed as a neighbor. The file content doesn't show how any of these use it.

## Notes
- `gh` is invoked through `execFile` with an argument list, never through a shell.
- The artifact `name` is interpolated into the API query string without URL-encoding.
- Cleanup of the scratch folder runs even if the download or a copy fails.
- Existing target files are overwritten, because `copyFile` is called without flags.

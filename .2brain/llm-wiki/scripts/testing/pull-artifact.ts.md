---
source: scripts/testing/pull-artifact.ts
source_sha256: 3e6c04769d40c7c9309a14dfd7c8edabccef2feb19f7ae696a0abea507041c5e
context_sha256: c38fc9c3c0162bc84b13c6033c1999feeb09905021e4f90e326ccc85c7671d4f
generated_at: 2026-12-14T07:59:32.483868+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/pull-artifact.ts

## Purpose
Downloads the newest artifact a nightly workflow uploaded and copies selected files out of it into the repo. It is the GitHub half of the `pull-*` scripts: nightlies have no write access, so they upload their measurements as artifacts rather than committing them. It requires the GitHub CLI (`gh`), logged in via `gh auth login`.

## Key elements
- `PulledFile` (exported interface): one file to extract, with `inArtifact` (path inside the artifact) and `target` (destination relative to the repo root; missing folders are created).
- `pullArtifact(artifact, log)` (exported): the entry point. It lists artifacts by name and picks the newest one with `newestArtifact`. It then downloads that artifact's run and copies the files out. It logs `[log] targets ← run <id> (<created_at>).` on success. It throws if no unexpired artifact from a run on `main` exists, or if GitHub can't be reached.
- `listArtifacts(name)` (internal): runs `gh api repos/{owner}/{repo}/actions/artifacts?name=…&per_page=100`. `gh` fills in owner and repo from the checkout's remote. It parses the JSON and returns the `artifacts` array.
- `download(runId, name, directory)` (internal): runs `gh run download <runId> --name <name> --dir <directory>`.
- `copyInto(directory)` (internal): returns a copier that creates the target's folder, then copies the file from the download directory to its `target`.
- `downloadAndCopy(runId, artifact)` (internal): creates a temp directory under the OS temp dir, downloads into it, and copies all files in parallel. It removes the temp directory in a `finally`, whether or not the copy succeeded.

## Relationships
- `scripts/testing/github-artifacts.ts`: supplies `newestArtifact` and the `GitHubArtifact` type. The selection logic (newest, unexpired, from a run on `main`) lives there. This file only calls it on the listed artifacts.
- `scripts/mutation/pull-report.ts` and `scripts/lighthouse/pull-baseline.ts`: the other `pull-*` scripts. They are the evident consumers of `pullArtifact` and `PulledFile`, which they would use to fetch their own nightly's artifact. The consumer relationship is inferred from the graph and the module doc, not visible in this file.

## Notes
- `execFile` is used via `promisify`, so arguments are passed as a list and never go through a shell.
- The artifact `name` is interpolated into the API query string without URL-encoding.
- Listing is capped at one page of 100 artifacts (the endpoint's page maximum).

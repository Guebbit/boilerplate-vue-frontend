---
source: scripts/testing/pull-artifact.ts
source_sha256: 3e6c04769d40c7c9309a14dfd7c8edabccef2feb19f7ae696a0abea507041c5e
context_sha256: c38fc9c3c0162bc84b13c6033c1999feeb09905021e4f90e326ccc85c7671d4f
generated_at: 2026-12-14T09:47:24.746867+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/pull-artifact.ts

## Purpose
Downloads the newest artifact uploaded by a nightly CI run and copies selected files out of it into the working tree. The nightlies have no write access and so can't commit their results. They upload them as artifacts, and this module is the GitHub half of the `pull-*` scripts that bring them back. It requires the GitHub CLI (`gh`), logged in with `gh auth login`.

## Key elements
- **`pullArtifact(artifact, log)`** is the only function exported besides the `PulledFile` type.
  - It lists artifacts by name, picks the newest unexpired one from a run on `main`, downloads it, and copies the requested files out.
  - It then logs `[log] targets ← run <id> (<created_at>).`
  - It throws if no suitable artifact exists or GitHub can't be reached.
- **`PulledFile`** (interface) describes one file to copy. `inArtifact` is its path inside the artifact, and `target` is where to write it, relative to the repo root. Missing target folders are created.
- **`listArtifacts`** (internal) runs `gh api repos/{owner}/{repo}/actions/artifacts?name=…&per_page=100`. `gh` fills in the owner and repo from the checkout's remote.
- **`download`** (internal) runs `gh run download <runId> --name <name> --dir <dir>`.
- **`copyInto`** (internal) builds a copier that creates the target's directory and then copies the file.
- **`downloadAndCopy`** (internal) creates a temp directory in the OS tmpdir, downloads into it, copies the files, and always removes the directory in `finally`.

## Relationships
- **`./github-artifacts`**: supplies `newestArtifact` and the `GitHubArtifact` type. `newestArtifact` does the selection of the unexpired artifact from a run on `main`. This file only fetches the list and passes it in.
- **`scripts/mutation/pull-report.ts`** and **`scripts/lighthouse/pull-baseline.ts`**: they are the sibling `pull-*` scripts this module serves as the GitHub half of. The file doesn't import them. They would be expected to call `pullArtifact` with their own artifact name, files and log tag.

## Notes
- `gh` is run through `execFile` with an argument list, never through a shell.
- The listing is capped at one page of 100 artifacts, with no pagination.
- Copies run in parallel via `Promise.all`.
- The scratch directory is cleaned up even if the download or copy fails.

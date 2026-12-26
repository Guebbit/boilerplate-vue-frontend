---
source: scripts/lighthouse/pull-baseline.ts
source_sha256: 97d5dba06d6ebe5e1d3dbafea75485ccbc8e8bbcd507146e72ec9c02e02f2185
context_sha256: 311df0a1e6c5d2e6c1059831aad23ac555cf6fc2b7b72858554435841b29ee48
generated_at: 2026-12-24T23:26:54.206277+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/pull-baseline.ts

## Purpose
A small CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub Actions artifact. This script fetches that artifact and overwrites the local baseline file so the developer can review the diff and commit it.

## Key elements
- `BASELINE_ARTIFACT`: the artifact name. It is `lighthouse-baseline` by default, or `lighthouse-baseline-core` when `--core` is in `process.argv`.
- `pullArtifact(...)` call: runs on import and is the script's only logic. It extracts the file `lighthouse-baseline.json` from inside the artifact and writes it to `LIGHTHOUSE_BASELINE_PATH`. The log prefix is `lighthouse-pull`.
- Success handler: prints a reminder to review with `git diff` and commit.
- Failure handler: prints the error message with a `[lighthouse-pull]` prefix and sets `process.exitCode = 1`.

## Relationships
- `./baseline`: supplies `LIGHTHOUSE_BASELINE_PATH`, the destination file the artifact is written over.
- `../testing/pull-artifact`: supplies `pullArtifact`, which does the artifact download and file placement. This script only supplies the artifact name, the file mapping, and the log label.

## Notes
- Requires the GitHub CLI, logged in with `gh auth login`.
- `--core` should be run from a `core` checkout.
- It exits 1 if no run has uploaded a baseline yet, or if GitHub cannot be reached.
- It only overwrites the working-tree file and doesn't commit anything.
- The file's header comment points to the "baseline-and-ratchet" section of the Lighthouse build docs for background.

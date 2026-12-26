---
source: scripts/lighthouse/pull-baseline.ts
source_sha256: 97d5dba06d6ebe5e1d3dbafea75485ccbc8e8bbcd507146e72ec9c02e02f2185
context_sha256: 311df0a1e6c5d2e6c1059831aad23ac555cf6fc2b7b72858554435841b29ee48
generated_at: 2026-12-24T23:16:46.191496+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/pull-baseline.ts

## Purpose
A CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run and writes it to the baseline path exported by `scripts/lighthouse/baseline.ts`. The nightly job has no write access, so it uploads the proposed baseline as a CI artifact. This script lets a developer fetch it, review the diff, and commit it. Its header comment points to the `baseline-and-ratchet` section of the project's Lighthouse build docs.

## Key elements
- `BASELINE_ARTIFACT`: the artifact name to download. It is `lighthouse-baseline` by default, or `lighthouse-baseline-core` when `--core` is in `process.argv`.
- `pullArtifact(...)` call: runs at module top level. It requests the artifact and maps the file named `lighthouse-baseline.json` inside it to `LIGHTHOUSE_BASELINE_PATH`. The log prefix is `lighthouse-pull`.
- Success handler: prints a reminder to review with `git diff` and commit.
- Error handler: prints `[lighthouse-pull]` plus the error message and sets `process.exitCode = 1`.

## Relationships
- `scripts/testing/pull-artifact.ts`: provides `pullArtifact`, which does the artifact download and file writing. This script only supplies the artifact name, the file mapping, and the log prefix.
- `scripts/lighthouse/baseline.ts`: provides `LIGHTHOUSE_BASELINE_PATH`, the destination file for the downloaded baseline.

## Notes
- Requires the GitHub CLI, logged in with `gh auth login`.
- `--core` should be used from a `core` checkout.
- Exits with code 1 if no run has uploaded a baseline yet, or if GitHub cannot be reached.
- The script overwrites the baseline file without committing anything. The developer commits it after reviewing.

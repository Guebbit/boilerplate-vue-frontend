---
source: scripts/lighthouse/pull-baseline.ts
generated_at: 2026-12-14T09:43:23.445927+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/pull-baseline.ts

## Purpose
A CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run and writes it over the Lighthouse baseline file at `LIGHTHOUSE_BASELINE_PATH`. The nightly job has no write access, so it uploads the proposed baseline as a GitHub Actions artifact. This script lets a developer fetch it, review the diff, and commit it normally. It requires the GitHub CLI, logged in via `gh auth login`.

## Key elements
- `BASELINE_ARTIFACT` (`'lighthouse-baseline'`): the artifact name that `lighthouse.yml` uploads.
- Top-level `pullArtifact(...)` call: requests that artifact and maps the file named `lighthouse-baseline.json` inside it to `LIGHTHOUSE_BASELINE_PATH`. It passes `'lighthouse-pull'` as the second argument, and the script's log lines use that same `[lighthouse-pull]` prefix.
- `.then` handler: prints a reminder to review with `git diff` and then commit.
- `.catch` handler: prints the error message (or the stringified value) and sets `process.exitCode = 1`.

## Relationships
- `./baseline`: supplies `LIGHTHOUSE_BASELINE_PATH`, the destination the downloaded file is written to.
- `../testing/pull-artifact`: supplies `pullArtifact`, which does the actual artifact download. This script only configures it with the artifact name and file mapping.

## Notes
- The script exits with code 1 if no run has uploaded a baseline yet, or if GitHub cannot be reached.
- It overwrites the baseline file directly. Use `git diff` to review the change before committing.
- The file's header comment points to the "baseline-and-ratchet" section of the Lighthouse build docs for more detail.

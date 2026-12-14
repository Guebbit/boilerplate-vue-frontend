---
source: scripts/lighthouse/pull-baseline.ts
generated_at: 2026-12-14T07:55:41.881161+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/pull-baseline.ts

## Purpose
A CLI script (`npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub artifact. This script fetches that artifact and writes it over the local baseline file (at `LIGHTHOUSE_BASELINE_PATH`), so a developer can review the diff and commit it.

## Key elements
- `BASELINE_ARTIFACT` (`'lighthouse-baseline'`): name of the artifact that `lighthouse.yml` uploads.
- Top-level `pullArtifact(...)` call: requests the artifact named `lighthouse-baseline`. It maps the file `lighthouse-baseline.json` inside the artifact to `LIGHTHOUSE_BASELINE_PATH`. It passes `'lighthouse-pull'` as the second argument, which is also the log prefix used in this file's messages.
- `.then` handler: logs a reminder to review the result with `git diff` and commit it.
- `.catch` handler: prints the error message with a `[lighthouse-pull]` prefix and sets `process.exitCode = 1`.

## Relationships
- `scripts/lighthouse/baseline.ts`: provides `LIGHTHOUSE_BASELINE_PATH`, the target path the artifact is written to.
- `scripts/testing/pull-artifact.ts`: provides `pullArtifact`, which does the actual artifact download. This file only supplies the artifact name, file mapping and label.

## Notes
- Requires the GitHub CLI, logged in via `gh auth login`.
- Exits with code 1 if no run has uploaded a baseline yet, or if GitHub cannot be reached.
- The script overwrites the local baseline file, so review the change with `git diff` before committing.
- The file's header comment points to the "baseline-and-ratchet" section of the Lighthouse build docs for further background.

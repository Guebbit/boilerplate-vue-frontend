---
source: scripts/lighthouse/pull-baseline.ts
generated_at: 2026-12-15T05:16:22.109777+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/pull-baseline.ts

## Purpose
A small CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub artifact. This script fetches that artifact and writes it over the baseline file at `LIGHTHOUSE_BASELINE_PATH`, so a developer can review the diff and commit it.

## Key elements
- `BASELINE_ARTIFACT` (`'lighthouse-baseline'`): the name of the artifact that `lighthouse.yml` uploads.
- Top-level `pullArtifact(...)` call: requests that artifact and maps the file named `lighthouse-baseline.json` inside it to `LIGHTHOUSE_BASELINE_PATH`. It uses the log prefix `'lighthouse-pull'`.
- Success handler: prints a reminder to review with `git diff` and then commit.
- Error handler: prints the error message (or `String(error)` for non-`Error` values) with a `[lighthouse-pull]` prefix and sets `process.exitCode = 1`.

## Relationships
- `scripts/testing/pull-artifact.ts`: provides `pullArtifact`, which does the artifact download. This script only supplies the artifact name, the file mapping and the log prefix.
- `scripts/lighthouse/baseline.ts`: provides `LIGHTHOUSE_BASELINE_PATH`, the destination file that gets overwritten.

## Notes
- Requires the GitHub CLI, logged in with `gh auth login`.
- Exits with code 1 if no run has uploaded a baseline yet, or if GitHub can't be reached.
- The script overwrites the baseline file in place and doesn't commit anything.
- The file header points to the `baseline-and-ratchet` section of the Lighthouse build docs for more background.

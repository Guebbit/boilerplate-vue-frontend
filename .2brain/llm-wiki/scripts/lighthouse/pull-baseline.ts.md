---
source: scripts/lighthouse/pull-baseline.ts
generated_at: 2026-12-19T04:25:52.051615+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/pull-baseline.ts

## Purpose
A small CLI script (run via `npm run test:lighthouse:pull`) that downloads the baseline proposed by the nightly Lighthouse run. The nightly job has no write access, so it uploads the proposed baseline as a GitHub artifact. This script fetches that artifact and writes it over the baseline file at `LIGHTHOUSE_BASELINE_PATH`, so a developer can review the diff and commit it.

## Key elements
- `BASELINE_ARTIFACT` — constant naming the artifact (`lighthouse-baseline`) that `lighthouse.yml` uploads.
- Top-level `pullArtifact(...)` call — requests that artifact and maps the file named `lighthouse-baseline.json` inside it to `LIGHTHOUSE_BASELINE_PATH`. It uses the log prefix `lighthouse-pull`.
- `.then` handler — logs a reminder to review the result with `git diff` and then commit it.
- `.catch` handler — prints the error message with the `[lighthouse-pull]` prefix and sets `process.exitCode = 1`.

## Relationships
- `scripts/testing/pull-artifact.ts` — supplies `pullArtifact`, which does the actual artifact download. This script only passes it the artifact name, the file mapping and the log prefix.
- `scripts/lighthouse/baseline.ts` — supplies `LIGHTHOUSE_BASELINE_PATH`, the target path the downloaded file is written to.

## Notes
- Requires the GitHub CLI, logged in with `gh auth login`.
- Exits with code 1 if no run has uploaded a baseline yet or GitHub cannot be reached.
- The script overwrites the baseline file but does not commit it. Review and commit it yourself.
- The file's header comment points to a "baseline-and-ratchet" section of the Lighthouse build docs for further documentation.

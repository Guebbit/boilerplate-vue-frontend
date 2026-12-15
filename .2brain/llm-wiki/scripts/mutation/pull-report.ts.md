---
source: scripts/mutation/pull-report.ts
generated_at: 2026-12-14T09:45:45.001027+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/pull-report.ts

## Purpose
CLI script (`npm run test:mutation:pull`) that downloads the newest nightly mutation-testing report from GitHub and then regenerates the mutation baseline from it. The report is the single source of truth; the baseline is derived from it locally exactly as CI does, so the two cannot disagree. It requires the GitHub CLI to be logged in (`gh auth login`).

## Key elements
- `REPORT_ARTIFACT` — the artifact name the nightly uploads (`mutation-report`, its whole `reports/mutation/` folder).
- `REPORT_DIRECTORY` — the directory of `MUTATION_REPORT_PATH`, i.e. where a local run writes its report. Pulled files go to the same place.
- `recordBaseline()` — runs `npx tsx scripts/mutation/check-baseline.ts --update` with inherited stdio and returns its exit code (`2` if no status is available). Exit code 1 means the nightly measured a file below its baseline.
- Top-level `pullArtifact(...)` call — fetches the report (`mutation.json`) and page (`index.html`) from the artifact into `REPORT_DIRECTORY`. On success it sets `process.exitCode` to `recordBaseline()`'s result and prints a reminder to review the baseline diff and commit it. On any error it logs `[mutation-pull] <message>` and sets exit code 1.

## Relationships
- `scripts/testing/pull-artifact.ts` — supplies `pullArtifact`, which does the actual artifact download. This script passes it the artifact name, the file mappings, and the log prefix `'mutation-pull'`.
- `scripts/mutation/baseline.ts` — supplies `MUTATION_REPORT_PATH`, which determines the download destination.

## Notes
- Exit code is 1 if no run has uploaded a report yet or GitHub cannot be reached.
- After a successful pull, the exit code is whatever the baseline update returns, so a regression reported by the ratchet makes the command fail even though the files were pulled.
- The baseline is not committed automatically; the user reviews the diff (`git diff mutation-baseline.json`) and commits it.
- The file's header comment points to a section named "the nightly holds no write access" in the mutation-testing build docs, which explains why the nightly does not commit the baseline itself.

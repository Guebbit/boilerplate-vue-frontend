---
source: scripts/mutation/pull-report.ts
source_sha256: 07b151a4e7af8074ea94915604da1d60c5f5bbc0ba7c9cc19e4a80bd30989f02
context_sha256: c54e3a562da52d5013a1f6c09a3a5bc46ad32e947fa713f2234c344ffaef1a89
generated_at: 2026-12-14T07:57:50.989680+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/pull-report.ts

## Purpose
CLI script (`npm run test:mutation:pull`) that downloads the latest nightly mutation-testing report from GitHub and places it where a local run would write it. It then regenerates the mutation baseline from that report, the same way the nightly does, so the report and baseline can't disagree. The user reviews the baseline diff and commits it. Requires the GitHub CLI, logged in via `gh auth login`.

## Key elements
- `REPORT_ARTIFACT` — the artifact name, `mutation-report`, which is the nightly's whole `reports/mutation/` folder.
- `REPORT_DIRECTORY` — the directory of `MUTATION_REPORT_PATH`, the same place a local run writes its report and page.
- `recordBaseline()` — runs `npx tsx scripts/mutation/check-baseline.ts --update` with inherited stdio. It returns that process's exit code, or `2` if no status is available. An exit code of 1 means the nightly measured a file below its baseline.
- Top-level `pullArtifact(...)` call — pulls the report's JSON and `index.html` files from the artifact into `REPORT_DIRECTORY`, using the log prefix `mutation-pull`.

## Relationships
- `scripts/testing/pull-artifact.ts` — supplies `pullArtifact`, which does the artifact download. This script passes it the artifact name and a list of `{ inArtifact, target }` file mappings.
- `scripts/mutation/baseline.ts` — supplies `MUTATION_REPORT_PATH`, which determines where the pulled files are written.

## Notes
- The baseline is recorded by spawning a separate `check-baseline` script as a subprocess, not by importing it.
- After a successful pull, `process.exitCode` is set to `recordBaseline()`'s result. The script can therefore exit non-zero even though the download succeeded.
- A failed pull (no report uploaded yet, or GitHub unreachable) logs the error and exits with 1.
- After recording the baseline, the script prints a reminder to review the baseline's git diff and commit it.
- The file's header comment points to a "the-nightly-holds-no-write-access" section of the mutation-testing build docs for background.

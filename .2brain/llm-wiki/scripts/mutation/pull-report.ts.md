---
source: scripts/mutation/pull-report.ts
generated_at: 2026-12-19T06:05:56.632887+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/pull-report.ts

## Purpose
CLI script behind `npm run test:mutation:pull`. It downloads the newest mutation-testing sweep's report from GitHub into the same place a local run writes it. It then records the mutation baseline from that report. The report is the single source and the baseline is derived from it, as in CI, so the two can't disagree. After it runs, you review the baseline diff and commit it. It needs the GitHub CLI, logged in with `gh auth login`.

## Key elements
- `REPORT_ARTIFACT`: the artifact name. It is `mutation-report` by default, or `mutation-report-core` when `--core` is in `process.argv`.
- `REPORT_DIRECTORY`: the directory of `MUTATION_REPORT_PATH`. Pulled files are written here.
- `recordBaseline()`: runs `npx tsx scripts/mutation/check-baseline.ts --update` with inherited stdio. It returns the exit status, or `2` if there is none. Per its doc comment, exit code 1 means the sweep measured a file below its baseline.
- Main flow: calls `pullArtifact` for the report's `mutation.json` and `index.html` files, using log prefix `mutation-pull`. On success it sets `process.exitCode` to the `recordBaseline()` result and prints a reminder to run `git diff` on the baseline file and commit. On error it logs `[mutation-pull] <message>` and sets exit code 1.

## Relationships
- `scripts/testing/pull-artifact.ts`: provides `pullArtifact`, which does the artifact download. This script gives it the artifact name and the file-to-target mapping.
- `scripts/mutation/baseline.ts`: provides `MUTATION_REPORT_PATH`, which fixes where the report and page are written.

## Notes
- `--core` selects core's sweep. Both sweeps run on the default branch, so only the artifact name tells them apart. Run it from a `core` checkout so the baseline record lands in core's baseline.
- The baseline update is done by a separate script run as a subprocess (`check-baseline.ts`), not imported.
- Exit code 1 comes from a failed pull (no report uploaded yet, or GitHub unreachable). It also comes from the baseline ratchet when a file falls below its baseline.
- The baseline is recorded only if the pull succeeds.
- The file's header comment points to a mutation-testing doc section named "the-sweep-holds-no-write-access" for further background.

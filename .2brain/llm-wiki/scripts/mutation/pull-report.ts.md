---
source: scripts/mutation/pull-report.ts
source_sha256: d598e840398fbfed0d9727cae5e69c794e0c9a9aab0f78ff898a45822f3ecd19
context_sha256: c54e3a562da52d5013a1f6c09a3a5bc46ad32e947fa713f2234c344ffaef1a89
generated_at: 2026-12-24T23:27:35.029254+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/pull-report.ts

## Purpose
CLI script (`npm run test:mutation:pull`) that downloads the newest mutation-testing sweep's report from GitHub and records a fresh baseline from it. The report is the single source, and the baseline is derived from it the same way CI does it, so the two cannot disagree. It requires the GitHub CLI to be logged in (`gh auth login`).

## Key elements
- `REPORT_ARTIFACT`: the artifact name to pull. It is `mutation-report` by default, or `mutation-report-core` when `--core` is in `process.argv`.
- `REPORT_DIRECTORY`: the directory of `MUTATION_REPORT_PATH`. This is where a local run writes its report, and the pulled files go to the same place.
- `recordBaseline()`: runs `npx tsx scripts/mutation/check-baseline.ts --update` with inherited stdio. It returns that command's exit status, or `2` if there is none. The exit code is 1 when the sweep measured a file below its baseline.
- Top-level `pullArtifact(...)` call: fetches the report's `mutation.json` and `index.html` from the artifact into `REPORT_DIRECTORY`, using the log prefix `mutation-pull`.
  - On success it sets `process.exitCode` to the `recordBaseline()` result and prints a reminder to review the baseline's diff (`git diff mutation-baseline.json`) and commit it.
  - On failure it logs the error message and sets exit code 1. This happens when no sweep has uploaded a report yet or GitHub is unreachable.

## Relationships
- `./baseline` (`scripts/mutation/baseline.ts`): imports `MUTATION_REPORT_PATH`, which decides where the pulled files land.
- `../testing/pull-artifact` (`scripts/testing/pull-artifact.ts`): imports `pullArtifact`, which does the artifact download. This script supplies the artifact name and the file-to-target mapping.
- The baseline update itself is not done in this file. It is delegated to a spawned `tsx` subprocess that runs a separate script with `--update`.

## Notes
- `--core` should be run from a `core` checkout so the baseline update lands in core's baseline. Both sweeps run on the default branch, so the artifact name alone tells them apart.
- The baseline is only written locally. Review and commit it yourself.

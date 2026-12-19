---
source: scripts/mutation/pull-report.ts
source_sha256: d598e840398fbfed0d9727cae5e69c794e0c9a9aab0f78ff898a45822f3ecd19
context_sha256: c54e3a562da52d5013a1f6c09a3a5bc46ad32e947fa713f2234c344ffaef1a89
generated_at: 2026-12-19T04:28:01.276420+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/mutation/pull-report.ts

## Purpose
CLI script (`npm run test:mutation:pull`) that downloads the newest mutation-testing sweep's report from GitHub and then records the mutation baseline from it. The report is the single source, and the baseline is derived from it exactly as the sweep does in CI, so the two can't disagree. It requires the GitHub CLI to be logged in (`gh auth login`).

## Key elements
- `REPORT_ARTIFACT`: the artifact name to pull. It is `mutation-report` by default and `mutation-report-core` when `--core` is in `process.argv`.
- `REPORT_DIRECTORY`: the directory of `MUTATION_REPORT_PATH`. This is where a local run writes its report, so pulled files go to the same place.
- `recordBaseline()`: runs `npx tsx scripts/mutation/check-baseline.ts --update` with inherited stdio. It returns the child's exit code, or `2` if there is no status. Exit code 1 means the sweep measured a file below its baseline.
- Top-level `pullArtifact(...)` call: fetches the report's JSON file and `index.html` from the artifact into `REPORT_DIRECTORY`, using the log prefix `mutation-pull`. On success it sets `process.exitCode` to `recordBaseline()`'s result and prints a reminder to review the baseline's git diff and commit it. On error it logs the message and sets exit code 1.

## Relationships
- `scripts/mutation/baseline.ts`: imports `MUTATION_REPORT_PATH`, which determines the destination directory for the pulled files.
- `scripts/testing/pull-artifact.ts`: imports `pullArtifact`, which does the artifact download. This script only supplies the artifact name and the file-to-target mapping.

## Notes
- `--core` selects core's sweep. Both sweeps run on the default branch, so the artifact name is the only thing that tells them apart. Run it from a `core` checkout so the baseline is written to core's baseline.
- Exit code 1 means no sweep has uploaded a report yet, or GitHub couldn't be reached.
- The baseline update is done by spawning a separate script (`check-baseline.ts` in the same folder) rather than importing it.
- Review the baseline diff before committing it.

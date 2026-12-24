---
source: scripts/testing/report-results.ts
generated_at: 2026-12-24T23:17:15.844336+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A standalone `tsx` script (`npm run test:report`) that reads a test runner's JSON report and prints a per-module summary: which module each test belongs to, where the time went, and which tests failed. It reads JSON rather than JUnit because JSON needs no extra dependency and carries more detail. The Jest `--json` and Vitest `json` reporter shapes match, so one reader serves both.

## Key elements
- `REPO_ROOT`: `process.cwd()`. It is used instead of `__dirname` or `import.meta.url` so the file works unchanged in CommonJS and ESM repos.
- `DEFAULT_REPORT`: the default report path, `reports/test-report.json` under the repo root. The comment says the `test:*:report` scripts write there, and that it is overridable.
- `SLOWEST`: 8, the row limit for each "slowest" section.
- `SuiteResult` and `Report`: interfaces for the slice of the Jest/Vitest JSON that the script reads.
- `bucketOf(file)`: maps a test file path to a bucket label.
  - `src/modules/<name>/...` gives `<name>`.
  - `tests/<layer>/...` gives `(<layer>)`.
  - `src/<area>/...` gives `(<area>)`.
  - Anything else gives `(other)`.
- `seconds(ms)`: formats milliseconds as `1.2s`.
- `readReport(file)`: parses the JSON. If the file is missing, it prints a hint to run `npm run test:unit:ci` and exits with code 2.
- `reportFile`: the first CLI argument resolved against the cwd, or `DEFAULT_REPORT`.
- Module-level script body, which runs on import:
  - Aggregates suites, tests, failures and time per bucket.
  - Sorts modules alphabetically first, then the parenthesised layer buckets.
  - Prints a headline of totals and summed suite time.
  - Prints the per-bucket table.
  - Prints the slowest suites and slowest tests.
  - Prints each failure with its bucket, file and the first line of its failure message.

## Relationships
No graph neighbors. It uses only `node:fs` and `node:path`. It consumes a JSON file produced by the `test:*:report` scripts or `test:unit:ci`, which are defined outside this file.

## Notes
- It is a fork of the backend's `scripts/testing/report-results.ts`. It is not kept in sync and is not in `SHARED_FILES`.
- It always exits 0 after printing, except for the missing-report exit 2. Pass or fail is left to the runner, so this script cannot disagree with it.
- Suite time is computed as `endTime - startTime`. A missing time counts as 0. Because workers run in parallel, the summed time is larger than the real wall-clock time.
- Layer labels start with `(`, and the sort relies on that to put them after modules. Plain ASCII order would put them first.
- Only tests with status `'failed'` count as failures.
- If PR-line annotations are ever needed, the header comment suggests adding a JUnit reporter alongside this script, not replacing it.

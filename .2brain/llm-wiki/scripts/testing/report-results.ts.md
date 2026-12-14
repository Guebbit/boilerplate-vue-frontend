---
source: scripts/testing/report-results.ts
generated_at: 2026-12-14T07:59:46.936965+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A `tsx` script (`npm run test:report`) that reads a test runner's JSON report and prints a per-module summary: test counts, failures and suite time, plus the slowest suites and tests and a list of failures named by module. It exists because raw logs and layer-shaped scripts (`test:unit`, `test:contract`, CI jobs) can't say which module owns a red build or what a module's tests cost.

## Key elements
- `REPO_ROOT` / `DEFAULT_REPORT`: root is `process.cwd()`. The default report path is a `reports/` subfolder of the root with a `test-report.json` filename.
- `SLOWEST`: the number of rows in each "slowest" section (8).
- `SuiteResult` / `Report`: the slice of Jest's `--json` shape the script reads (`testResults[]` of files, each with `assertionResults[]`). Vitest's `json` reporter emits the same shape.
- `bucketOf(file)`: maps a test file path to a bucket label.
  - `src/modules/<name>/...` gives `<name>`.
  - `tests/<layer>/...` gives `(<layer>)`.
  - Other `src/<area>/...` gives `(<area>)`.
  - Anything else gives `(other)`.
- `readReport(file)`: parses the JSON. If the file is missing, it prints a hint to run `npm run test:unit:ci` and exits with code 2.
- `reportFile`: the first CLI argument resolved against the cwd, else `DEFAULT_REPORT`.
- `buckets` / `rows`: totals per bucket (suites, tests, failed, ms). Rows are sorted with modules alphabetically first, then the parenthesised layer buckets, via `isLayer`.
- Output, in order: a headline with totals and summed suite time, the per-bucket table, the slowest suites, the slowest tests, and a failures list (only if any failed). Each failure shows bucket, file and the first line of its first failure message.

## Relationships
No graph neighbors. The script reads a report file and imports no local modules. Its only imports are Node built-ins (`node:fs`, `node:path`).

## Notes
- All logic runs at module top level on import. There is no exported API and no `main()`.
- `process.cwd()` is used instead of `__dirname` or `import.meta.url` so the file works unchanged in both CommonJS and ESM repos. It must be run from the package root (e.g. via `npm run`).
- The header describes this as a fork of the backend's copy of the script, not kept in step with it.
- The "suite time" is the sum of per-suite `endTime - startTime`, so it exceeds real wall-clock time when workers run in parallel. Missing timings count as 0.
- Only tests with `status === 'failed'` are counted as failures per bucket.
- The script exits 0 whenever a report is read, even if tests failed. The runner already gated on the result, so a second verdict here could duplicate or contradict it. Exit 2 occurs only when the report is missing.
- JSON was chosen over JUnit to avoid needing `jest-junit` on the backend and to keep per-assertion durations and full messages. The header says a JUnit reporter should be added alongside this one, not in place of it, if PR annotations are wanted.

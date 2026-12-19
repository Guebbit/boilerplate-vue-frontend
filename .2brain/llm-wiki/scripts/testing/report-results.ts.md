---
source: scripts/testing/report-results.ts
generated_at: 2026-12-19T04:30:00.523669+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A CLI script (`npm run test:report`) that reads a test runner's JSON report (Jest `--json` or Vitest `json` reporter, which share the same shape) and prints what a raw log doesn't show: which module each test and failure belongs to, and where the time went. It is a fork of the backend's `scripts/testing/report-results.ts`. It is not kept in sync with the original. JSON was chosen over JUnit because it needs no extra dependency and carries per-assertion durations and full failure messages.

## Key elements
- `REPO_ROOT` is `process.cwd()`. It is used instead of `__dirname` or `import.meta.url` so the same file works in both CommonJS and ESM repos.
- `DEFAULT_REPORT` is the default report path under the repo root (`reports/test-report.json` in the code), where the `test:*:report` scripts are said to write.
- `SLOWEST` is 8, the row limit for the "slowest" sections.
- `SuiteResult` and `Report` are the minimal types for the JSON fields the script reads.
- `bucketOf(file)` maps a test path to a bucket label:
  - `src/modules/<name>/…` becomes `<name>`.
  - `tests/<layer>/…` becomes `(layer)`.
  - Other `src/<area>/…` becomes `(area)`.
  - Anything else becomes `(other)`.
- `seconds(ms)` formats milliseconds as `1.2s`.
- `readReport(file)` parses the JSON. If the file is missing, it prints a hint to run `npm run test:unit:ci` and exits with code 2.
- `reportFile` is the first CLI argument resolved against the cwd, or `DEFAULT_REPORT` if none is given.
- Top-level script body, which runs on import and prints in this order:
  1. A headline with totals, pass/fail/pending counts and summed suite time.
  2. A per-bucket table of suites, tests, failed and time. Modules come first, sorted alphabetically, followed by the `(layer)` buckets.
  3. The slowest suites.
  4. The slowest individual tests.
  5. A failures list, printed only if there are failures. Each entry shows the bucket, test name, file and the first line of the failure message.

## Relationships
It has no graph neighbors. It uses only Node built-ins (`node:fs`, `node:path`) and reads a JSON file produced by the test runner.

## Notes
- The script always exits 0 after a successful read. Pass/fail gating is left to the test runner, so this script never contradicts it. The only non-zero exit is code 2 for a missing report.
- Suite time is the sum of per-suite `endTime - startTime`. With parallel workers this exceeds real wall-clock time. Suites that lack timings count as 0 ms.
- Only assertions with status `failed` are counted as failures.
- The `module` column also holds layer and area buckets. Parenthesised labels are sorted after module names on purpose, since ASCII order would put them first.
- If PR-line annotations are ever needed, the comments suggest adding a JUnit reporter alongside this script rather than replacing the JSON.

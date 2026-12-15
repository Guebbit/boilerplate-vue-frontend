---
source: scripts/testing/report-results.ts
generated_at: 2026-12-14T09:47:38.151482+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A `tsx` script (`npm run test:report`) that reads a test runner's JSON report and prints two things a raw log doesn't show: which module each failure belongs to, and where the time went. It is a fork of the backend's `scripts/testing/report-results.ts`, not kept in sync. It works because Vitest's `json` reporter emits the same shape as Jest's `--json` (`testResults[]` with `assertionResults[]`). JSON was chosen over JUnit because it needs no extra dependency and carries per-assertion durations and full failure messages.

## Key elements
- `REPO_ROOT` (`process.cwd()`) and `DEFAULT_REPORT`: the package root and the default report path (a `reports/test-report.json` location under it). The first CLI argument overrides the path.
- `SLOWEST` (8): row count for the "slowest" sections.
- `SuiteResult` / `Report`: the slice of the Jest/Vitest JSON shape the script reads.
- `bucketOf(file)`: maps a test path to a bucket label.
  - `src/modules/<name>/…` gives `<name>`.
  - `tests/<layer>/…` gives `(<layer>)`.
  - Other `src/<area>/…` gives `(<area>)`.
  - Anything else gives `(other)`.
- `seconds(ms)`: formats milliseconds as `1.2s`.
- `readReport(file)`: parses the JSON. If the file is missing, it prints a hint to run `npm run test:unit:ci` and exits with code 2.
- `Bucket` / `buckets`: per-bucket totals of suites, tests, failed tests and milliseconds.
- `isLayer` and `rows`: sort modules alphabetically first, then the parenthesised layer buckets.
- Output, in order:
  - A headline with total, passed, failed and pending counts, plus summed suite time.
  - A per-bucket table.
  - The slowest suites.
  - The slowest tests.
  - A failures list showing bucket, file and the first line of the failure message. It prints only if there are failures.

## Relationships
No graph neighbors. It reads only a JSON report file from disk, and it imports only `node:fs` and `node:path`.

## Notes
- It runs its logic at module top level, with no exported API.
- It always exits 0 after a successful read. The runner already gated on pass/fail, so a second verdict here could duplicate or contradict it.
- It uses `process.cwd()` rather than `__dirname` or `import.meta.url`, so the same file works unchanged in CommonJS and ESM repos. It therefore assumes it is run from the package root, as `npm run` does.
- The "suite time" is the sum of per-suite `endTime - startTime`. With parallel workers this exceeds the real wall clock. Suites with no timings count as 0 ms.
- Only assertions with status `'failed'` count as failures.
- If a JUnit reporter is ever added for PR annotations, the file says to add it alongside this one rather than replace it.

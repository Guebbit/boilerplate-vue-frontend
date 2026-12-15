---
source: scripts/testing/report-results.ts
generated_at: 2026-12-15T05:17:56.930009+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A CLI script (`npm run test:report`) that reads a test runner's JSON report and prints a per-module summary, the slowest suites and tests, and failures labelled by module. It exists because raw logs and the layer-shaped scripts (`test:unit`, `test:contract`, CI jobs) don't show which module owns a failure or what a module's tests cost. It is a fork of the backend's `report-results.ts`. It works on both repos because Vitest's `json` reporter and Jest's `--json` emit the same shape.

## Key elements
- `REPO_ROOT` is `process.cwd()`. It is used instead of `__dirname` or `import.meta.url` so the same file works in CommonJS and ESM repos.
- `DEFAULT_REPORT` is the default report path, `reports/test-report.json` under the repo root. The first CLI argument overrides it.
- `SLOWEST` is 8, the row count for the "slowest" sections.
- `SuiteResult` and `Report` describe the slice of the Jest-style JSON that is read: `testResults[]` with `assertionResults[]`, plus the `num*Tests` totals.
- `bucketOf(file)` maps a test path to a bucket label:
  - `src/modules/<name>/...` gives the module name.
  - `tests/<layer>/...` gives `(<layer>)`.
  - Other `src/<area>/...` gives `(<area>)`.
  - Anything else gives `(other)`.
- `readReport(file)` parses the JSON. If the file is missing, it prints how to produce one (`npm run test:unit:ci`) and exits with code 2.
- `seconds(ms)` formats milliseconds as `1.2s`.
- The top-level script body does the work when run, with no exported API:
  - It rolls suites up into `Bucket` totals (suites, tests, failed, ms).
  - It sorts modules alphabetically first, then the parenthesised layer buckets, because `(` sorts before letters in ASCII.
  - It prints a headline with totals and summed suite time.
  - It prints the per-bucket table, the slowest suites, the slowest tests, and a failures list. The failures list shows the bucket, file and first line of the failure message, and appears only if there are failures.

## Relationships
No graph neighbors. The file is standalone and imports only `node:fs` and `node:path`. Its header comments mention the backend's `scripts/testing/report-results.ts`, which it forks and does not keep in step, but nothing is imported from it.

## Notes
- The script always exits 0 after a successful read. The runner has already gated pass/fail, and a second verdict here could duplicate or contradict it. The only non-zero exit is 2, for a missing report.
- Suite time is the sum of `endTime - startTime` across suites. With parallel workers it exceeds the real wall clock. Suites without timings count as 0 ms.
- Only assertions with status `'failed'` are counted as failures.
- The header explains why the report is JSON and not JUnit. JUnit would need `jest-junit` on the backend. If PR-line annotations are wanted later, a JUnit reporter should be added alongside this one, not replace it.
- The table header label is always `module`, even for layer buckets.

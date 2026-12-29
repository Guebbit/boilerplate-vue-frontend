---
source: scripts/testing/report-results.ts
source_sha256: 2498770d1e1e4df78fa90d1e4b158a2e94d36f24ea1743bc465ddadec035fe3b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-29T05:36:23.424568+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A CLI script (`npm run test:report`) that reads a test runner's JSON report (Jest `--json` or Vitest `json` reporter, which share a shape) and prints a per-module summary, the slowest suites and tests, and failures labelled by module. It exists because raw logs and the layer-shaped npm scripts can't say which module owns a failure or what a module's tests cost. It is a fork of the backend's script of the same name. The fork is not kept in step with it and is not listed in `SHARED_FILES`.

## Key elements
- `REPO_ROOT` / `DEFAULT_REPORT`: `process.cwd()` and the default report path under it. The path is built from the `reports` directory and a `test-report.json` file name, and it is where the `test:*:report` scripts write.
- `SLOWEST` (8): row limit for the "slowest" sections.
- `SuiteResult`, `Report`: types for the slice of the JSON report that is read (`testResults[]` of files, each with `assertionResults[]`).
- `bucketOf(file)`: maps a test path to a label.
  - `src/modules/<name>/...` gives `<name>`.
  - `tests/<layer>/...` gives `(<layer>)`.
  - `src/<area>/...` gives `(<area>)`.
  - Anything else gives `(other)`.
- `seconds(ms)`: formats milliseconds as `1.2s`.
- `readReport(file)`: parses the JSON. If the file is missing, it prints how to produce one (`npm run test:unit:ci`) and exits with code 2.
- Top-level flow (no exported API; it runs on import):
  1. Roll suites up into a `buckets` map of suites, tests, failed and milliseconds.
  2. Sort the rows, with modules first and alphabetical, then the parenthesised layer buckets.
  3. Print a headline of totals and summed suite time.
  4. Print the per-bucket table.
  5. Print the slowest suites.
  6. Print the slowest tests.
  7. Print failures, if any, as bucket, name, file and the first line of the failure message.

## Relationships
No graph neighbours. The script imports only `node:fs` and `node:path`. It reads a JSON file that the runner's `test:*:report` scripts write, and it does not import any other project file.

## Notes
- The report path is the first CLI argument if given, otherwise the default path built from `reports` and `test-report.json` under the working directory.
- It uses `process.cwd()` instead of `__dirname` or `import.meta.url`. The same file has to work in both a CommonJS repo and an ESM repo.
- Layer buckets are sorted after modules on purpose. `(` sorts before letters in ASCII, so a plain sort would put them first.
- Suite time is the sum of `endTime - startTime` across suites. Parallel workers make it larger than real wall-clock time. A suite with no timings counts as 0 ms.
- Failed tests are counted by `status === 'failed'`.
- The script always exits 0 once a report is read. The runner already gated the build, and a second verdict could disagree with it. The only non-zero exit is code 2 for a missing report.
- JSON was chosen over JUnit because it needs no extra dependency, such as `jest-junit`, and carries more detail. The header comment says a JUnit reporter should be added alongside this script, not in place of it, if PR-line annotations are ever wanted.

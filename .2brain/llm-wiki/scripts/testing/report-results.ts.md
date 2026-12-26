---
source: scripts/testing/report-results.ts
source_sha256: 2498770d1e1e4df78fa90d1e4b158a2e94d36f24ea1743bc465ddadec035fe3b
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:28:00.273315+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A CLI script (`npm run test:report`) that reads a test runner's JSON report (Vitest `json` reporter or Jest `--json`) and prints a per-module summary of suites, tests, failures and time, plus the slowest suites and tests and a list of failures named by module. It exists because raw logs and layer-shaped scripts can't say which module owns a red build or what a module's tests cost. JSON was chosen over JUnit because it needs no extra dependency and carries per-assertion durations and full failure messages.

## Key elements
- `REPO_ROOT`: the current working directory, used instead of `__dirname` or `import.meta.url` so the same file works in CommonJS and ESM repos.
- `DEFAULT_REPORT`: the default report location, a `reports` directory under the repo root.
- `SLOWEST`: 8, the number of rows in each "slowest" section.
- `SuiteResult`, `Report`, `Bucket`: interfaces for the slice of the report that is read and for per-bucket totals.
- `bucketOf(file)`: maps a test file path to a bucket label.
  - `src/modules/<name>/…` gives `<name>`.
  - `tests/<layer>/…` gives `(<layer>)`.
  - `src/<area>/…` gives `(<area>)`.
  - Anything else gives `(other)`.
- `seconds(ms)`: formats milliseconds as `1.2s`.
- `readReport(file)`: parses the JSON. If the file is missing, it prints a hint to run `npm run test:unit:ci` and exits with code 2.
- Top-level script body, which runs on import and does the following:
  - Rolls suites up into per-bucket totals.
  - Sorts the rows, with modules alphabetically first and `(layer)` buckets last.
  - Prints a headline and a table.
  - Prints the slowest suites and slowest tests.
  - Prints failures (bucket, test name, file, first line of the failure message), only if any exist.

## Relationships
No graph neighbors. It is standalone and uses only the Node built-ins `node:fs` and `node:path`. Its header comment says it is a fork of the backend's version of this script and is not kept in step with it.

## Notes
- The report path is the first CLI argument, resolved against the cwd, or else `DEFAULT_REPORT`.
- It always exits 0 after a successful read, even when tests failed. The runner already gated on pass/fail, and a second verdict here could duplicate or contradict it. Only a missing report exits non-zero (2).
- Suite time is `endTime - startTime`, with missing values treated as 0. The headline "suite time" sums these, so with parallel workers it is larger than real wall-clock time.
- Only assertions with status `failed` count as failures, and only the first line of the first failure message is shown.
- The comment on `total` says the counts come from Jest, but the script reads the same top-level fields from either runner's report.
- Layer buckets are sorted after modules because `(` sorts before letters in ASCII.
- The error hint names only `npm run test:unit:ci`, although the `DEFAULT_REPORT` comment refers to `test:*:report` scripts.

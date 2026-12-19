---
source: scripts/testing/report-results.ts
generated_at: 2026-12-19T06:07:21.948645+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/testing/report-results.ts

## Purpose
A CLI script (`npm run test:report`) that reads a test runner's JSON report (Jest `--json` or Vitest `json` reporter, which share a shape) and prints a per-module summary: tests, failures and time. It also lists the slowest suites and tests, and names each failure by module. It exists because the other test tooling is layer-shaped (`test:unit`, `test:contract`, CI jobs) and can't say which module owns a red build or what a module's tests cost.

## Key elements
- `REPO_ROOT` – `process.cwd()`, used instead of `__dirname`/`import.meta.url` so the same file works unchanged in CommonJS and ESM repos.
- `DEFAULT_REPORT` – the default report path, a `reports/test-report.json` location under `REPO_ROOT`.
- `SLOWEST` – 8, the number of rows in each "slowest" list.
- `SuiteResult` / `Report` – the slice of the JSON report that is read: `testResults[]` of files, each with `assertionResults[]`, plus the `num*Tests` totals.
- `bucketOf(file)` – maps a test file path to a bucket label:
  - `src/modules/<name>/…` → `<name>`
  - `tests/<layer>/…` → `(layer)`
  - `src/<area>/…` → `(area)`
  - anything else → `(other)`
- `readReport(file)` – parses the JSON. If the file is missing, it prints how to produce one (`npm run test:unit:ci`) and exits with code 2.
- `Bucket` / `buckets` – per-label totals of suites, tests, failed tests and milliseconds.
- `rows` – the buckets sorted with modules first (alphabetical), then parenthesised layer/area buckets.
- `seconds(ms)` – formats milliseconds as `1.2s`.

At module top level (no exported API), the script then prints:
1. A headline with total, passed, failed and pending counts and summed suite time.
2. The per-bucket table.
3. The slowest suites.
4. The slowest individual tests, tagged by bucket.
5. A failures section, shown only when there are failures. Each entry gives the bucket, test name, file and the first line of the failure message.

## Relationships
No graph neighbors. It depends only on Node's built-in `node:fs` and `node:path` modules. Its header comments describe it as a fork of the backend's copy of this script, which is not kept in step with it.

## Notes
- The report path is the first CLI argument (resolved against the cwd). Otherwise it is `DEFAULT_REPORT`. Despite the comment on `DEFAULT_REPORT` saying it is "overridable", the only override is the CLI argument.
- A missing report file is the only way this script exits non-zero (exit 2). It never exits non-zero because of test failures, since the runner has already gated on those.
- The "suite time" is the sum of per-suite `endTime - startTime`. With parallel workers this exceeds the real wall-clock time. A suite with no timings counts as 0 ms.
- Only assertions with status `failed` count as failures. The headline uses the report's own `num*Tests` totals, with absent values treated as 0.
- JSON was chosen over JUnit because it needs no extra dependency (Jest would need `jest-junit`) and carries more detail. The header suggests adding a JUnit reporter alongside this script, not replacing it, if PR-line annotations are ever wanted.

---
source: tests/unit/scripts/e2e/flaky-report.spec.ts
source_sha256: 5e1d166395b8791ebeb78b4564b833e3e52a2156eba114a17eedac8017c96a9b
context_sha256: c7966cebd456bedc10bf542150ab88ee0471532e7b003627e5ca06983cf88f5b
generated_at: 2026-12-15T05:38:36.505987+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/flaky-report.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/flaky-report.ts`, which reports e2e tests that passed only on a retry. The main property under test is the filter. A test that passed on its first attempt, or one that failed every attempt, is not flaky and must not be reported. Reporting either would bury the signal the report exists to surface. File I/O is exercised only against temp paths, never the real `reports/` directory.

## Key elements
- **`scratch` / `reportFile()`**: `reportFile()` creates a fresh temp directory and returns a path to `nested/flaky.jsonl` inside it. The nested directory does not exist yet. An `afterEach` hook removes every directory the test created.
- **`ENTRY`**: a shared `FlakyTest` fixture (a spec path under `tests/e2e/specs/`, title `cart › adds`, 2 attempts).
- **`flakyTestsIn` tests**:
  - A test with state `passed` and more than one attempt is kept. Its title array is joined with ` › `, and the result carries the spec and attempt count.
  - A first-attempt pass and an all-attempts failure are both dropped.
- **Report file tests** (`recordFlakyTests`, `readFlakyTests`, `resetFlakyReport`):
  - Entries accumulate across writes, which mimics concurrent shards appending.
  - Recording an empty list leaves the file reading back as `[]`.
  - After a reset, the file reads back empty.
  - A malformed line appended to the file is skipped rather than thrown, and the valid entries still load.
- **`formatFlakyReport` tests**:
  - It returns `[]` when nothing was flaky.
  - In CI it emits a header line, `[e2e] 1 test(s) passed only on a retry — flaky, not green:`, followed by a `::warning file=…,title=Flaky e2e test::… (passed on attempt N)` annotation per test.
  - Outside CI it emits plain lines of the form `  - <spec> › <title> (attempt N)`.

## Relationships
Imports `flakyTestsIn`, `formatFlakyReport`, `readFlakyTests`, `recordFlakyTests`, `resetFlakyReport` and the `FlakyTest` type from `scripts/e2e/flaky-report.ts`, which is the only module under test. Each file function takes an explicit path argument, so the tests can redirect it to a temp location.

## Notes
- `flakyTestsIn` is fed minimal Cypress-like result objects (`title` array, `state`, `attempts` array). Only those fields are exercised.
- The `.jsonl` format means one JSON object per line, which is why a corrupt line can be skipped without losing the others.

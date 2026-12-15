---
source: scripts/e2e/report-flaky.ts
source_sha256: 902ba6f191cc494fb32c917f60ccf837e119a9e500c07599f9f8c2904254f602
context_sha256: c7966cebd456bedc10bf542150ab88ee0471532e7b003627e5ca06983cf88f5b
generated_at: 2026-12-14T09:36:31.456303+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/report-flaky.ts

## Purpose
A small `tsx` executable that prints the tests from the last Cypress run that passed only on a retry (flaky tests). It exists for runs that do not go through `run-shards.ts`, such as the live profile or a single spec. A CI step calls it after Cypress, whatever the Cypress outcome.

## Key elements
- `printFlakyReport()` (imported from `./flaky-report`): the only call in the file, made at top level on execution.
- There are no other functions, classes, or exports. The file is a thin entry point.

## Relationships
- `scripts/e2e/flaky-report.ts`: provides `printFlakyReport`, which holds the report logic. This file only invokes it. See that file for how the report is built.

## Notes
- Always exits 0. A retry-pass is treated as a warning, not a failure, so this step should never fail the CI job.
- Has a `#!/usr/bin/env tsx` shebang, so it can be run directly or via `tsx`.

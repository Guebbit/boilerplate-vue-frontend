---
source: scripts/e2e/report-flaky.ts
source_sha256: 902ba6f191cc494fb32c917f60ccf837e119a9e500c07599f9f8c2904254f602
context_sha256: c7966cebd456bedc10bf542150ab88ee0471532e7b003627e5ca06983cf88f5b
generated_at: 2026-12-14T07:48:52.911903+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/report-flaky.ts

## Purpose
A tiny `tsx` executable script that prints the tests from the last Cypress run that passed only after a retry. It covers runs that do not go through `run-shards.ts` (the live profile, a single spec). A CI step calls it after Cypress, whatever the Cypress outcome.

## Key elements
- Shebang `#!/usr/bin/env tsx`: the file is run directly as a script.
- `printFlakyReport()` (imported from `./flaky-report`): the only call. It does the actual reporting.

## Relationships
- `scripts/e2e/flaky-report.ts`: provides `printFlakyReport`. This file is only a thin entry point around it, and the reporting logic lives there.

## Notes
- It always exits 0. A retry-pass is treated as a warning, not a failure.
- Runs that go through `run-shards.ts` are not the intended use of this script.

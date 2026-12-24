---
source: tests/unit/scripts/lighthouse/audit-environment.spec.ts
generated_at: 2026-12-24T23:32:45.867957+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/audit-environment.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/audit-environment.ts`. They check that the environment used for the Lighthouse audit build points only at loopback addresses, and that the entrypoint generator scripts the audit runs are the container's own.

## Key elements
- **`auditEnvironment` tests**
  - Calls `auditEnvironment(3190)`. It keeps every key whose name ends in `URL` or `SRC` (matched with the regex `/URL$|SRC$/`) and parses each value with `new URL`. It asserts that at least one such key exists and that every hostname is `localhost` or `127.0.0.1`.
  - Asserts that analytics go to the sink port: `VITE_FARO_URL` is `http://127.0.0.1:3190/collect` and `VITE_UMAMI_SRC` is `http://127.0.0.1:3190/script.js`.
- **`generatorScripts` test**
  - Calls `generatorScripts('docker/docker-entrypoint.d')` and takes the basename of each returned path. It asserts that the first two are `40-generate-runtime-config.sh` and `41-generate-security-txt.sh`, in that order.

## Relationships
- Imports `auditEnvironment` and `generatorScripts` from `scripts/lighthouse/audit-environment.ts`. That module is the only code under test.

## Notes
- The loopback test is a guard. Any new `*URL` or `*SRC` variable added to `auditEnvironment` must also resolve to a local host, or the test fails.
- The generator test only checks the first two entries, so more scripts may follow them.
- The generator test passes a relative path (`docker/docker-entrypoint.d`), so it depends on the working directory the tests run from.

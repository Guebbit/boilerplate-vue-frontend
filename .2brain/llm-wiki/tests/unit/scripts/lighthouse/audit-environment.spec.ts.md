---
source: tests/unit/scripts/lighthouse/audit-environment.spec.ts
generated_at: 2026-12-14T12:38:57.945652+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/audit-environment.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/audit-environment.ts`. They check that the environment used for the Lighthouse audit build only points at loopback addresses. They also check that the generator scripts the audit runs are the container's own.

## Key elements
- **`auditEnvironment` tests**
  - *All URLs are local*: calls `auditEnvironment(3190)` and keeps every entry whose key matches the regex `/URL$|SRC$/` (that is, ends in `URL` or `SRC`). It parses each value with `new URL(...)` and requires the hostname to be `localhost` or `127.0.0.1`. It also asserts that at least one such entry exists, so the check can't pass on an empty set.
  - *Analytics go to the sink port*: with port 3190, `VITE_FARO_URL` must equal `http://127.0.0.1:3190/collect`. `VITE_UMAMI_SRC` must equal `http://127.0.0.1:3190/script.js`.
- **`generatorScripts` test**: calls `generatorScripts('docker/docker-entrypoint.d')`, takes the basename of each returned path, and expects the first two to be `40-generate-runtime-config.sh` and `41-generate-security-txt.sh`, in that order.

## Relationships
- Imports `auditEnvironment` and `generatorScripts` from `scripts/lighthouse/audit-environment.ts`, which is the only module under test.
- The `generatorScripts` test passes it a directory path string and checks the names of the scripts it returns.

## Notes
- The URL check selects keys by regex (`/URL$|SRC$/`). A new environment variable whose name doesn't end in `URL` or `SRC` won't be covered by the loopback assertion.
- The generator test only checks the first two names with `slice(0, 2)`, so extra scripts after them are allowed.
- Port `3190` is an arbitrary test value passed to `auditEnvironment`.

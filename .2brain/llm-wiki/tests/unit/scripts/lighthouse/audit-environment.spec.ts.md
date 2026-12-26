---
source: tests/unit/scripts/lighthouse/audit-environment.spec.ts
generated_at: 2026-12-25T00:00:06.517456+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/audit-environment.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/audit-environment.ts`. They check that the environment used for the Lighthouse audit build points only at loopback addresses and that the container's own generator scripts are the ones found and run.

## Key elements
- **`describe('auditEnvironment')`**
  - *points every URL at this machine*: calls `auditEnvironment(3190)` and takes every entry whose key matches the regex `/URL$|SRC$/`, meaning keys ending in `URL` or `SRC`. It asserts there is at least one and that each value's hostname is `localhost` or `127.0.0.1`.
  - *sends analytics to the sink port*: asserts `VITE_FARO_URL` is `http://127.0.0.1:3190/collect` and `VITE_UMAMI_SRC` is `http://127.0.0.1:3190/script.js`.
- **`describe('generatorScripts')`**
  - *finds the runtime-config and security.txt generators, in order*: calls `generatorScripts('docker/docker-entrypoint.d')` and maps each result to its basename. It asserts the first two are `40-generate-runtime-config.sh` and `41-generate-security-txt.sh`.

## Relationships
- Imports `auditEnvironment` and `generatorScripts` from `scripts/lighthouse/audit-environment.ts`, the only module under test.
- The `generatorScripts` test passes a directory path as an argument, so it depends on that directory containing scripts with those two filenames.

## Notes
- The port `3190` is a test value passed to `auditEnvironment`. The analytics URLs must carry whatever port is passed in.
- The loopback check only covers keys ending in `URL` or `SRC`. A new variable with a different suffix would not be checked.
- The generator test checks only the first two entries (`slice(0, 2)`), so additional generators after them won't break it.

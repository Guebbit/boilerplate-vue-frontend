---
source: tests/unit/scripts/lighthouse/audit-environment.spec.ts
generated_at: 2026-12-14T09:22:50.286768+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/audit-environment.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/audit-environment.ts`. They check that the environment used for the Lighthouse audit build points only at loopback addresses, and that the container's own generator scripts are discovered in the right order.

## Key elements
- **`auditEnvironment` suite**
  - *"points every URL at this machine"*: calls `auditEnvironment(3190)`, takes every entry whose key matches the regex `/URL$|SRC$/` (i.e. ends in `URL` or `SRC`), and parses each value with `new URL`. It asserts at least one such entry exists, and that every hostname is `localhost` or `127.0.0.1`.
  - *"sends analytics to the sink port"*: asserts `VITE_FARO_URL` is `http://127.0.0.1:3190/collect` and `VITE_UMAMI_SRC` is `http://127.0.0.1:3190/script.js`.
- **`generatorScripts` suite**
  - *"finds the runtime-config and security.txt generators, in order"*: calls `generatorScripts('docker/docker-entrypoint.d')`, reduces each path to its basename, and asserts the first two are `40-generate-runtime-config.sh` and `41-generate-security-txt.sh`.

## Relationships
- Imports `auditEnvironment` and `generatorScripts` from `scripts/lighthouse/audit-environment.ts`, the only module under test.

## Notes
- The argument `3190` is the port of the local analytics sink. The tests expect the Faro and Umami endpoints to use that port on `127.0.0.1`.
- The loopback check only covers keys matching `/URL$|SRC$/`. Other variables are not checked.
- The `generatorScripts` test checks only the first two results (`slice(0, 2)`), so extra scripts after them would not fail it.
- The generator test is given the relative path `docker/docker-entrypoint.d`. The file does not show whether it is resolved against the working directory.

---
source: tests/unit/scripts/lighthouse/audit-environment.spec.ts
generated_at: 2026-12-19T04:45:53.616071+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/audit-environment.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/audit-environment.ts`. They check that the Lighthouse audit build bakes only loopback URLs and that it runs the container's own generator scripts.

## Key elements
- **`auditEnvironment` suite**
  - *"points every URL at this machine"*: calls `auditEnvironment(3190)` and keeps entries whose keys match the regex `/URL$|SRC$/`, meaning keys ending in `URL` or `SRC`. It asserts there is at least one and that every hostname is `localhost` or `127.0.0.1`.
  - *"sends analytics to the sink port"*: asserts that `VITE_FARO_URL` is `http://127.0.0.1:3190/collect` and `VITE_UMAMI_SRC` is `http://127.0.0.1:3190/script.js`.
- **`generatorScripts` suite**
  - *"finds the runtime-config and security.txt generators, in order"*: calls `generatorScripts('docker/docker-entrypoint.d')`. It asserts that the first two file basenames are `40-generate-runtime-config.sh` and `41-generate-security-txt.sh`.

## Relationships
- Imports `auditEnvironment` and `generatorScripts` from `scripts/lighthouse/audit-environment.ts`, which is the only module under test.

## Notes
- The loopback test selects variables by key suffix. A new env var that doesn't match that pattern is not checked.
- The port `3190` is arbitrary in these tests. The analytics assertions show that the port is used for the sink's `/collect` and `/script.js` endpoints.
- The `generatorScripts` test passes a relative directory path, so it likely depends on the working directory.
- The ordering assertion only checks the first two results with `slice(0, 2)`. Other scripts may follow them.

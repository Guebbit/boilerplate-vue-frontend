---
source: tests/unit/scripts/lighthouse/audit-environment.spec.ts
generated_at: 2026-12-15T05:39:21.141461+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/audit-environment.spec.ts

## Purpose
Vitest unit tests for `scripts/lighthouse/audit-environment.ts`. They check that the environment used for the Lighthouse audit build only references loopback URLs, and that the generator scripts it runs come from the container's own entrypoint directory.

## Key elements
- **`describe('auditEnvironment')`**: tests `auditEnvironment(3190)`, which takes a port.
  - *Loopback check*: every entry whose key matches the regex `/URL$|SRC$/` (that is, ends in `URL` or `SRC`) must parse as a URL with hostname `localhost` or `127.0.0.1`. The test also asserts that at least one such key exists, so the check can't pass on an empty set.
  - *Analytics sink check*: `VITE_FARO_URL` must equal `http://127.0.0.1:3190/collect`. `VITE_UMAMI_SRC` must equal `http://127.0.0.1:3190/script.js`.
- **`describe('generatorScripts')`**: calls `generatorScripts('docker/docker-entrypoint.d')`. It takes the basename of each returned path and expects the first two to be `40-generate-runtime-config.sh` and `41-generate-security-txt.sh`, in that order.

## Relationships
- Imports `auditEnvironment` and `generatorScripts` from `scripts/lighthouse/audit-environment.ts`, the only module under test. Nothing is mocked.

## Notes
- The loopback test relies on a naming convention. Only keys ending in `URL` or `SRC` are inspected, so a new external URL under a differently named key would not be caught.
- The generator test only checks the first two entries (`slice(0, 2)`). Further scripts may follow.
- The generator path `docker/docker-entrypoint.d` is relative, so the test depends on the working directory at run time (presumably the repo root). The file itself doesn't say.

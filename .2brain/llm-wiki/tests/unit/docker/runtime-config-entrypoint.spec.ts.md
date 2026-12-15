---
source: tests/unit/docker/runtime-config-entrypoint.spec.ts
generated_at: 2026-12-14T12:15:05.476528+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/runtime-config-entrypoint.spec.ts

## Purpose
Vitest unit tests for the two halves of the app's runtime config. The first half is `index.html`, which loads `config.js` from the app's base URL, so a cold deep link such as `/en/products/42` still boots with the config. The second half is the Docker entrypoint script `docker/docker-entrypoint.d/40-generate-runtime-config.sh`, which writes `config.js` from environment variables.

## Key elements
- `indexHtml`: the contents of the repo-root `index.html`, read once at module load.
- `script`: the resolved path to `docker/docker-entrypoint.d/40-generate-runtime-config.sh`.
- `root`: a per-test scratch directory, created in `beforeEach` with `mkdtempSync` under the OS temp dir and removed in `afterEach`.
- `generate(environment)`: runs the script with `sh` through `spawnSync`. The child gets only `PATH`, `NGINX_HTML_ROOT=root` and the variables passed in. It asserts exit status 0 and returns the contents of `<root>/config.js`.
- `describe('index.html runtime config script')`:
  - Asserts that `index.html` contains `<script src="%BASE_URL%config.js"></script>`.
  - Asserts that it has no `src="./config.js"`, which a deep link would resolve under the route.
- `describe('40-generate-runtime-config.sh')` checks that the script:
  - Writes under `NGINX_HTML_ROOT` and emits only the keys that are set. With only `VITE_API_URL` set, `FARO_URL` is absent.
  - Creates `NGINX_HTML_ROOT` if it is missing. The test comment says the image's web root is a tmpfs path that does not exist at first start.
  - Maps `VITE_*` variables to runtime keys without the prefix. For example, `VITE_TOURS_ENABLED=false` becomes `"TOURS_ENABLED": "false",`.
  - Omits a key whose value is blank.
  - Escapes a double quote and drops a newline, so a value cannot break out of the string. `a"b\nc` becomes `"APP_NAME": "a\"bc",`.

## Relationships
- This file has no graph neighbors. It imports only Vitest and Node built-ins (`node:child_process`, `node:fs`, `node:os`, `node:path`).
- It reads and executes files by path at run time, not through imports. These are the repo-root `index.html` and the `40-generate-runtime-config.sh` entrypoint script.

## Notes
- The script runs with a minimal environment, so only the variables a test passes in are visible to it. The tests don't see ambient `VITE_*` values.
- The `index.html` checks are plain string and regex matches on the file text. The `%BASE_URL%` placeholder is not resolved by Vite in these tests.
- Each case must exit with status 0 and produce a `config.js`, or `generate` fails its assertion or the file read.

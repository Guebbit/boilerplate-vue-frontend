---
source: tests/unit/docker/runtime-config-entrypoint.spec.ts
generated_at: 2026-12-19T06:35:24.706614+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/runtime-config-entrypoint.spec.ts

## Purpose
Vitest unit tests for the two halves of the app's runtime configuration. The first half is `index.html`, which must load `config.js` from the app's base so a cold deep link such as `/en/products/42` still boots with it. The second half is the entrypoint script `docker/docker-entrypoint.d/40-generate-runtime-config.sh`, which writes `config.js` from environment variables.

## Key elements
- `indexHtml`: the contents of the repo-root `index.html`, read once at module load.
- `script`: the resolved path to `docker/docker-entrypoint.d/40-generate-runtime-config.sh`.
- `root`: a scratch web root. `beforeEach` creates it with `mkdtempSync` under the OS temp dir, and `afterEach` removes it.
- `generate(environment)`: runs the script with `sh` using `spawnSync`. The child's environment is only `PATH`, `NGINX_HTML_ROOT` (set to `root`) and the variables passed in. It asserts exit status 0 and returns the contents of the generated `config.js`.
- `describe('index.html runtime config script')`:
  - Asserts that `index.html` contains `<script src="%BASE_URL%config.js"></script>`.
  - Asserts that `index.html` has no `src="./config.js"`, because a document-relative path would resolve under the route on a deep link.
- `describe('40-generate-runtime-config.sh')`:
  - Writes `config.js` under `NGINX_HTML_ROOT` and includes only the keys that are set. For example, setting `VITE_API_URL` produces `"API_URL": "http://localhost:3100",` and no `FARO_URL` appears.
  - Creates `NGINX_HTML_ROOT` if it is missing. The image's web root is a tmpfs path that does not exist at first start.
  - Writes `VITE_TOURS_ENABLED=false` as `"TOURS_ENABLED": "false",`.
  - Omits a key whose value is blank.
  - Escapes a double quote and drops a newline, so `a"b\nc` becomes `"APP_NAME": "a\"bc",` and a value cannot break out of the string.

## Relationships
The file has no graph neighbors. It does not import any application modules. Outside the graph, it reads `index.html` and runs `docker/docker-entrypoint.d/40-generate-runtime-config.sh` directly from disk.

## Notes
- The script is executed for real in a child `sh` process, not mocked. Running the tests therefore requires `sh` on the machine.
- The child's environment is limited to `PATH` plus the test's own variables, so host environment variables cannot leak into a test.
- The `index.html` checks are string assertions on the file's contents. They do not run Vite.

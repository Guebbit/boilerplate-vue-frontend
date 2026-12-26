---
source: tests/unit/docker/runtime-config-entrypoint.spec.ts
source_sha256: f9c482e4fcf966eb44c5505b95e48e891c5daabde159b214e9b241a9c9948bd9
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-24T23:52:00.538235+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/runtime-config-entrypoint.spec.ts

## Purpose
Vitest unit tests for the two halves of the app's runtime configuration: `index.html` loading `config.js` from the app's base URL (so a cold deep link such as `/en/products/42` still boots with it), and the shell script `docker/docker-entrypoint.d/40-generate-runtime-config.sh`, which writes `config.js` from environment variables.

## Key elements
- `indexHtml`: contents of the repo-root `index.html`, read once at module load.
- `script`: resolved path to `docker/docker-entrypoint.d/40-generate-runtime-config.sh`.
- `root` / `beforeEach` / `afterEach`: each test gets a fresh temp directory (`runtime-config-*` under the OS tmpdir), which is removed afterwards.
- `generate(environment)`: runs the script with `sh` through `spawnSync`. The environment is only `PATH`, `NGINX_HTML_ROOT` (set to the temp root) and the variables passed in. It asserts exit status 0 and returns the contents of the generated `config.js`.
- `describe('index.html runtime config script')`:
  - `index.html` contains `<script src="%BASE_URL%config.js"></script>`.
  - `index.html` has no `src="./config.js"`, because a document-relative path would resolve under the route on a deep link.
- `describe('40-generate-runtime-config.sh')`:
  - It writes under `NGINX_HTML_ROOT` and includes only the keys that are set. For example, `VITE_API_URL` produces `"API_URL": "http://localhost:3100",` and no `FARO_URL`.
  - It creates `NGINX_HTML_ROOT` if the directory is missing. The image's web root is a tmpfs path that does not exist at first start.
  - `VITE_TOURS_ENABLED=false` is written as `"TOURS_ENABLED": "false",`.
  - A blank value (`VITE_API_URL=''`) is omitted.
  - The value `a"b\nc` for `VITE_APP_NAME` is written as `"APP_NAME": "a\"bc",`. The quote is escaped and the newline is dropped, so a value can't break out of the string.

## Relationships
- Reads `index.html` and executes `docker/docker-entrypoint.d/40-generate-runtime-config.sh`, both located relative to this file by path. Neither is imported as a module.
- It has no graph neighbors.

## Notes
- The script runs with a minimal environment, so any variable not passed to `generate` is unset. This keeps the "only keys that are set" assertions deterministic.
- The tests need a POSIX `sh` on `PATH`.
- The `index.html` checks are plain string and regex matches. They don't render the page or run Vite.

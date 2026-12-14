---
source: tests/unit/docker/runtime-config-entrypoint.spec.ts
source_sha256: f9c482e4fcf966eb44c5505b95e48e891c5daabde159b214e9b241a9c9948bd9
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:00:26.103375+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/runtime-config-entrypoint.spec.ts

## Purpose
Vitest unit tests for the two halves of the app's runtime config. They check that `index.html` loads `config.js` anchored to the app base (so a cold deep link such as `/en/products/42` still boots with it). They also check that the Docker entrypoint script `docker/docker-entrypoint.d/40-generate-runtime-config.sh` writes `config.js` correctly from environment variables.

## Key elements
- `indexHtml`: contents of the repo-root `index.html`, read once at module load.
- `script`: resolved path to `40-generate-runtime-config.sh`.
- `root`: a per-test temp directory that serves as the web root.
- `generate(environment)`: runs the script with `sh` via `spawnSync`. The environment is only `PATH`, `NGINX_HTML_ROOT` (set to `root`), and the given variables. It asserts exit status 0 and returns the contents of the generated `config.js`.
- `beforeEach` / `afterEach`: create the temp dir with `mkdtempSync` and delete it afterwards.
- `describe('index.html runtime config script')`:
  - Asserts the page contains `<script src="%BASE_URL%config.js"></script>`.
  - Asserts there is no `src="./config.js"`, because a document-relative path would resolve under the route on a deep link.
- `describe('40-generate-runtime-config.sh')`:
  - Writes under `NGINX_HTML_ROOT`, and only for keys that are set (for example, `VITE_API_URL` gives `"API_URL": "...",` with no `FARO_URL`).
  - Creates a missing `NGINX_HTML_ROOT`.
  - Maps `VITE_*` variables to runtime keys without the prefix (`VITE_TOURS_ENABLED` gives `"TOURS_ENABLED": "false",`).
  - Omits blank values.
  - Escapes `"` and drops newlines in values, so `a"b\nc` becomes `"a\"bc"`.

## Relationships
- It has no dependency-graph neighbors and no module imports from the project. It only reads files and spawns a process, using Node built-ins (`node:child_process`, `node:fs`, `node:os`, `node:path`) and Vitest.

## Notes
- The tests use a real `sh` process and the filesystem, not mocks. The subprocess env is deliberately minimal, so ambient variables do not leak into the output.
- The "missing root" test removes the temp dir and points `root` at a nested non-existent path. This mirrors the image's tmpfs web root, which does not exist at first start. `afterEach` then cleans up the reassigned `root`.
- The index.html checks are plain string and regex matches on the source, not a rendered or built page.

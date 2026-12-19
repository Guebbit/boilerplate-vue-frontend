---
source: docker/docker-entrypoint.d/40-generate-runtime-config.sh
source_sha256: c5d40b5fc82c7664c75fd65e2150d185913852167db6e28cdc0efb54f87734a5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T05:56:57.482457+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/40-generate-runtime-config.sh

## Purpose
An nginx container entrypoint script that writes `config.js` into the web root at every container start. It builds the file from the container's own `VITE_*` environment variables, so a config change needs a restart rather than a rebuild. The official nginx image sources every executable `*.sh` under `/docker-entrypoint.d/` before it starts nginx, so the script runs automatically.

## Key elements
- **`HTML_ROOT` / `CONFIG_FILE`**: `HTML_ROOT` is `NGINX_HTML_ROOT`, defaulting to `/usr/share/nginx/html`. The output path is `$HTML_ROOT/config.js`. The script runs `mkdir -p` on the root first.
- **`json_escape`**: escapes backslashes and double quotes with `sed`, then strips control characters (`\000-\037`, including newlines) with `tr`. This keeps a bad env value from breaking the generated JS.
- **`config_entry key value`**: prints one `  "KEY": "value",` line. It prints nothing when the value is empty or unset, so the key is simply absent (`undefined` to the reader).
- **Main block**: writes `window.__APP_CONFIG = { ... };` to `config.js`. It maps these keys from `VITE_*` variables:
  - API and app: `API_URL`, `API_SSE`, `APP_NAME`, `APP_LOGO`, `AXIOS_TIMEOUT`, `MAX_UPLOAD_BYTES`
  - Locale: `LOCALE_APP`, `APP_DEFAULT_LOCALE`, `APP_FALLBACK_LOCALE`
  - Logging and display: `APP_LOG_LEVEL`, `APP_LOG_SCOPES`, `APP_EMPTY_VALUE`
  - Faro: `FARO_URL`, `FARO_APP_NAME`, `FARO_APP_VERSION`, `FARO_ENVIRONMENT`
  - Umami: `UMAMI_SRC`, `UMAMI_WEBSITE_ID`, `UMAMI_REQUIRE_CONSENT`
  - Tours: `TOURS_ENABLED`
- It ends by echoing `$0: wrote $CONFIG_FILE`.

## Relationships
The dependency graph lists no neighbors for this file, and it has no tracked interactions with other files.

## Notes
- The script uses `set -eu`. The `${VAR:-}` expansions keep unset variables from aborting it.
- Every value is treated as public because it already ships to the browser in the compiled bundle. Never add secrets here.
- Every entry ends with a trailing comma, including the last. That is valid in a JS object literal, so no entry is special-cased.
- Values are always emitted as JSON strings, even numeric or boolean ones such as `AXIOS_TIMEOUT` and `TOURS_ENABLED`. Parsing is left to the reader.
- In the image, `NGINX_HTML_ROOT` points at `/tmp/runtime/html`, a tmpfs that is empty at first start. This is why the script creates the directory.
- To expose a new setting, add a `config_entry` line here.
- The script's comments name a reader module, the page that loads the generated file, a Lighthouse build script that overrides `NGINX_HTML_ROOT`, and a documentation page covering the whitelist. None of these are graph neighbors.

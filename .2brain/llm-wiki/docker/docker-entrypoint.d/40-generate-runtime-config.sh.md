---
source: docker/docker-entrypoint.d/40-generate-runtime-config.sh
source_sha256: c5d40b5fc82c7664c75fd65e2150d185913852167db6e28cdc0efb54f87734a5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:34:36.530642+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/40-generate-runtime-config.sh

## Purpose

Container startup script that writes `config.js` under the web root from the container's environment variables each time it starts. Changing configuration therefore requires a restart rather than an image rebuild. The official nginx image sources every executable `*.sh` in `/docker-entrypoint.d/` before launching nginx, so the script runs automatically. The generated file only contains values that already ship to the browser in the compiled bundle, so it must never hold secrets.

## Key elements

- `HTML_ROOT` / `CONFIG_FILE`: the web root is `NGINX_HTML_ROOT`, defaulting to `/usr/share/nginx/html`. The output is `$HTML_ROOT/config.js`. The script runs `mkdir -p` on the root first, because the image points it at a tmpfs (`/tmp/runtime/html`) that is empty at first start.
- `json_escape`: escapes backslashes and double quotes, then strips control characters (`\000-\037`). This keeps newlines in operator-supplied values from breaking the generated JS.
- `config_entry key value`: prints `  "KEY": "escaped value",` only when the value is non-empty. An unset or blank variable leaves the key out, so the reader sees `undefined`.
- Main block: emits `window.__APP_CONFIG = { ... };`, with one `config_entry` call per whitelisted key. Each key maps to a like-named environment variable (for example `API_URL` from `VITE_API_URL`). The covered groups are:
  - API: URL and SSE.
  - App: name, logo, locales, log level and scopes, empty-value placeholder.
  - HTTP and upload: Axios timeout, max upload bytes.
  - Faro: URL, app name, version, environment.
  - Umami: src, website ID, consent requirement.
  - Product tours: enabled flag.
- Finishes by echoing `$0: wrote $CONFIG_FILE`.

## Relationships

This file has no dependency-graph neighbors; it is run directly by the nginx image's entrypoint at container start.

## Notes

- Runs under `set -eu`; every variable is read as `${VAR:-}`, so unset variables are safe.
- The trailing comma after the last entry is valid in a JS object literal, so no entry needs special handling as "last".
- The file is rewritten on every start. Any hand edits to `config.js` are lost.

---
source: docker/docker-entrypoint.d/40-generate-runtime-config.sh
generated_at: 2026-12-14T09:22:25.592043+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/40-generate-runtime-config.sh

## Purpose
An nginx container entrypoint script that writes `config.js` into the web root at every container start, using the container's own environment variables. Config changes therefore need a restart rather than a rebuild. The official nginx image sources every executable `*.sh` in `/docker-entrypoint.d/` before starting nginx. The values are all non-secret, since they already ship to the browser in the compiled bundle.

## Key elements
- `HTML_ROOT` / `CONFIG_FILE`: the web root is `NGINX_HTML_ROOT`, defaulting to `/usr/share/nginx/html`. The output file is `$HTML_ROOT/config.js`. The script runs `mkdir -p` on the root first, because the image's tmpfs root is empty at first start.
- `json_escape()`: escapes backslashes and double quotes, then strips control characters (`\000-\037`). Stripping them keeps newlines in an operator-supplied value from breaking the generated JS.
- `config_entry key value`: prints one `  "KEY": "value",` line. It prints nothing when the value is empty or unset, so an absent key reads as `undefined`.
- Main block: writes `window.__APP_CONFIG = { ... };` to `config.js`. Each entry maps one environment variable to a key by dropping the variable's prefix. Examples: `VITE_API_URL` becomes `API_URL`, and `VITE_FARO_URL` becomes `FARO_URL`.
  - The keys cover API, app name and logo, locale, logging, axios timeout, max upload bytes, Faro, Umami and tours.
- Ends by echoing `"$0: wrote $CONFIG_FILE"`.

## Relationships
The dependency graph lists no neighbors, so this file has no tracked interactions with other files. The comments in the file mention a reader of `window.__APP_CONFIG` in the app source, the page that loads `config.js` before the app bundle, a Lighthouse build script that sets `NGINX_HTML_ROOT`, and an operations doc describing the design and whitelist. None of these are graph-linked.

## Notes
- Because the script uses `set -eu`, a failure aborts startup. `${VAR:-}` guards every read, so unset variables are safe.
- The trailing comma after every entry, including the last, is valid in a JS object literal. No entry needs special-casing.
- Adding a new runtime setting means adding a `config_entry` line here. Only variables listed explicitly are exported.
- Never put secrets in this file, because `config.js` is served to browsers.

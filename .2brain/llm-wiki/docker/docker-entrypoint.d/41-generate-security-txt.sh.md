---
source: docker/docker-entrypoint.d/41-generate-security-txt.sh
generated_at: 2026-12-14T09:22:36.076365+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/41-generate-security-txt.sh

## Purpose
Container startup script that writes `/.well-known/security.txt` (RFC 9116) from environment variables each time the container starts. It is off by default: unless both a contact and an expiry are configured, no file is written and nginx answers 404. This means a fork never publishes someone else's security contact. It runs at container start, not at build time, like `config.js`.

## Key elements
- **`HTML_ROOT` / `TARGET_DIR` / `TARGET_FILE`**: the output path is `$NGINX_HTML_ROOT/.well-known/security.txt`. `NGINX_HTML_ROOT` defaults to `/usr/share/nginx/html`.
- **`clean()`**: prints its argument with control characters (octal 0–37) stripped. This keeps each value on one line, so a newline in an env var can't inject an extra header line.
- **Inputs**:
  - `VITE_SECURITY_CONTACT`: becomes `Contact:` (required).
  - `VITE_SECURITY_EXPIRES`: becomes `Expires:` (required). It is passed through as written; the operator supplies an ISO 8601 date-time.
  - `VITE_SECURITY_POLICY_URL`: becomes `Policy:` (optional).
- **Flow**:
  1. Delete any existing `security.txt`.
  2. If `CONTACT` or `EXPIRES` is empty, log a message and `exit 0`.
  3. Otherwise `mkdir -p` the directory and write `Contact`, `Expires`, `Policy` (only if set) and a fixed `Preferred-Languages: en`.
  4. Log the path written.

## Relationships
No graph neighbors. The script's header comment refers to an nginx `location = /.well-known/security.txt` block that returns 404 when the file is absent. That configuration is outside this file and is not a listed neighbor.

## Notes
- The script deletes the old file on every start, so a stale file never outlives the configuration that produced it.
- It exits 0 when unconfigured, so the container still starts normally.
- It runs under `set -eu` in POSIX `sh`.
- The `Expires` value is not validated or reformatted.
- `Preferred-Languages` is hard-coded to `en`.

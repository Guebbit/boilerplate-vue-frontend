---
source: docker/docker-entrypoint.d/41-generate-security-txt.sh
source_sha256: cd7c9b2a04f15ce1569d5778974edfac993c794b956c52de4d1d34e5300bfed5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-19T05:57:07.883182+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/41-generate-security-txt.sh

## Purpose
A container entrypoint script that writes an RFC 9116 `/.well-known/security.txt` file from environment variables each time the container starts. It is opt-in: if the required variables aren't set, no file is written and nginx answers 404. This stops a fork from publishing someone else's security contact. Values are read at runtime, not build time.

## Key elements
- **`HTML_ROOT`, `TARGET_DIR`, `TARGET_FILE`**: The output path is `${NGINX_HTML_ROOT:-/usr/share/nginx/html}/.well-known/security.txt`.
- **`clean()`**: Strips control characters (`\000-\037`) from a value with `tr -d`. This keeps each value on one line, so a newline in an env var can't inject extra header lines.
- **Inputs**:
  - `VITE_SECURITY_CONTACT` (required)
  - `VITE_SECURITY_EXPIRES` (required). It is passed through unchanged, so the operator must supply an ISO 8601 date-time.
  - `VITE_SECURITY_POLICY_URL` (optional)
- **Stale file removal**: `rm -f "$TARGET_FILE"` runs on every start, before the checks. An old file therefore never outlives the configuration that produced it.
- **Guard**: If `CONTACT` or `EXPIRES` is empty, the script logs a message and exits 0 without writing anything.
- **Output**: The script creates the directory, then writes `Contact:` and `Expires:`. It adds `Policy:` only if a policy URL is set, and always adds `Preferred-Languages: en`.

## Relationships
No graph neighbors. The script is self-contained and reads only environment variables.

## Notes
- It runs under `set -eu` with `#!/bin/sh`, so it is POSIX shell. An unset variable would abort the script, which is why every variable uses a `:-` default.
- Contact and Expires are the only fields the RFC requires, so both must be set to publish.
- `Preferred-Languages: en` is hardcoded.
- Only control characters are stripped. The values are not otherwise checked as URIs or valid dates.

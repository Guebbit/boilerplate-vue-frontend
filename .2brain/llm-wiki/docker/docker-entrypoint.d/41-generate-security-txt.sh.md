---
source: docker/docker-entrypoint.d/41-generate-security-txt.sh
source_sha256: cd7c9b2a04f15ce1569d5778974edfac993c794b956c52de4d1d34e5300bfed5
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T07:34:47.221936+00:00
model: claude-code:claude-sonnet-5-5
---

# docker/docker-entrypoint.d/41-generate-security-txt.sh

## Purpose
A container entrypoint script that writes `/.well-known/security.txt` (RFC 9116) from environment variables each time the container starts. It is off by default: unless both a contact and an expiry are set, no file is written. In that case nginx answers 404, so a fork never publishes someone else's security contact. Generation happens at runtime rather than build time.

## Key elements
- **`HTML_ROOT` / `TARGET_DIR` / `TARGET_FILE`**: the web root is `NGINX_HTML_ROOT`, defaulting to `/usr/share/nginx/html`. The output is `$HTML_ROOT/.well-known/security.txt`.
- **`clean()`**: prints its argument with control characters (`\000-\037`) removed. This keeps each value on one line, so a newline in an env var can't inject an extra header line.
- **Inputs** (all passed through `clean`):
  - `VITE_SECURITY_CONTACT`: required, written as `Contact:`.
  - `VITE_SECURITY_EXPIRES`: required, written as `Expires:`. It is passed through as written, so the operator must supply an ISO 8601 date-time.
  - `VITE_SECURITY_POLICY_URL`: optional, written as `Policy:` only if non-empty.
- **Flow**:
  1. Delete any existing `security.txt`.
  2. If `CONTACT` or `EXPIRES` is empty, log a message and `exit 0`.
  3. Otherwise create the directory and write the file.
  4. Always append `Preferred-Languages: en`.
  5. Log the path written.

## Relationships
No graph neighbors; this script is self-contained and interacts with other files only through the filesystem and environment.

## Notes
- The stale file is removed before the check, so unsetting the variables and restarting unpublishes the file.
- Contact and Expires are the only fields RFC 9116 requires, so both must be set to publish.
- The script uses `set -eu` and exits 0 when not publishing, so a missing configuration never blocks container startup.
- `Preferred-Languages: en` is hard-coded and not configurable.
- Control-character stripping does not validate the format of the contact or the date.

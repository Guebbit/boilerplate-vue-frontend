---
source: tests/unit/docker/security-txt-entrypoint.spec.ts
source_sha256: db8b252fb5e6c087778a5828a06124954009901db390c5a9ac023e373d11e269
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T09:00:31.128203+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/security-txt-entrypoint.spec.ts

## Purpose
Vitest unit tests for the Docker entrypoint script `docker/docker-entrypoint.d/41-generate-security-txt.sh`. They check that the script is off by default and only publishes a `security.txt` (RFC 9116) when its two required fields, Contact and Expires, are both configured.

## Key elements
- `script`: resolved path to the shell script under test.
- `root`: a per-test temp directory, created in `beforeEach` with `mkdtempSync` and removed in `afterEach`. It is passed to the script as `NGINX_HTML_ROOT`.
- `run(environment)`: runs the script with `sh` via `spawnSync`. The environment contains only `PATH`, `NGINX_HTML_ROOT` and the given variables. It asserts exit status 0.
- `target()`: returns `<root>/.well-known/security.txt`, where the script is expected to write.
- Test cases:
  - Nothing is published when unconfigured.
  - Nothing is published when only `VITE_SECURITY_CONTACT` is set, with no Expires.
  - With Contact and Expires, the file is exactly `Contact: …\nExpires: …\nPreferred-Languages: en\n`. A `Policy:` line appears only when `VITE_SECURITY_POLICY_URL` is set.
  - A previously written file is removed when the script is re-run without configuration.
  - A newline inside `VITE_SECURITY_CONTACT` cannot inject an extra `Expires` line. The output must contain exactly one line starting with `Expires`.

## Relationships
No graph neighbors. The only dependency is the shell script, which the test locates by relative path and runs as a child process. It does not import it.

## Notes
- The script's exit status must be 0 in every scenario, including unconfigured runs, because `run` asserts this.
- The minimal environment passed to the script means no host environment variables leak into a case.

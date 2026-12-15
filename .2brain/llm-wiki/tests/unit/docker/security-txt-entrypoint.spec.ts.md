---
source: tests/unit/docker/security-txt-entrypoint.spec.ts
source_sha256: db8b252fb5e6c087778a5828a06124954009901db390c5a9ac023e373d11e269
context_sha256: 1db6f1e92515af6467e76d17917651897685b578d8c480dda6db78731674b2a0
generated_at: 2026-12-14T12:15:17.509738+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/docker/security-txt-entrypoint.spec.ts

## Purpose
Vitest unit tests for the Docker entrypoint script `docker/docker-entrypoint.d/41-generate-security-txt.sh`. They verify that `security.txt` publishing is off by default and that RFC 9116's two required fields (Contact and Expires) gate publication.

## Key elements
- `script`: resolved path to the shell script under test.
- `root`: scratch web root, created per test with `mkdtempSync` in the OS temp dir and removed in `afterEach`.
- `run(environment)`: runs the script with `sh`, using an env of only `PATH`, `NGINX_HTML_ROOT=root`, and the given variables. It asserts exit status 0.
- `target()`: returns `<root>/.well-known/security.txt`, the expected output path.
- Test cases:
  - Nothing is written when no variables are set.
  - Nothing is written when `VITE_SECURITY_CONTACT` is set without `VITE_SECURITY_EXPIRES`.
  - With both set, the file is exactly `Contact: …`, `Expires: …` and `Preferred-Languages: en`, each on its own line. `Policy: …` is added only when `VITE_SECURITY_POLICY_URL` is set.
  - A previously written file is removed when the config is later withdrawn.
  - A newline inside `VITE_SECURITY_CONTACT` can't inject an extra `Expires` line. Exactly one line starts with `Expires`.

## Relationships
No graph neighbors. The file is self-contained within the dependency graph: it imports only Vitest and Node built-ins and no application code. It runs the shell script under test as a subprocess through `spawnSync`.

## Notes
- The script is run with a minimal environment, so only the variables a test passes affect its behavior.
- Every run must exit 0, including runs that publish nothing.
- The script's output is written under `NGINX_HTML_ROOT`, so the tests never touch a real web root.

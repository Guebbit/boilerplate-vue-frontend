---
source: scripts/e2e/with-ports.ts
source_sha256: b492dd480e03da785b50d6c77e5b23748c0ca942c40712c78b234d67095dd71e
context_sha256: 288396428fdfe900b4a08bc2bdaee830b6ec133397054b1929c248d3ac222585
generated_at: 2026-12-29T05:48:22.824304+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/with-ports.ts

## Purpose
A CLI wrapper that runs a command after substituting the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` in its arguments. `npm run` does not read `.env` and `package.json` scripts cannot define defaults, so scripts such as `start-server-and-test` URLs and `vite preview --port` use placeholders. This wrapper fills them in. Before running, it also refuses to start if a port it would fill in is already in use.

## Key elements
- `given`: the raw command-line arguments (`process.argv.slice(2)`), placeholders included.
- `process.loadEnvFile()`: loads `.env` into `process.env` at startup. A missing file is ignored, since CI passes env directly.
- `answers(port)`: resolves `true` if a TCP connection to `localhost:port` succeeds, and `false` on error.
- `folderOfListener(port)`: runs `ss -ltnpH` to find the listening PID, then reads `/proc/<pid>/cwd`. It returns `'an unknown folder'` if no PID is found. It is Linux-only, for the current user's processes.
- `ownPorts`: the ports this run starts its own server on.
  - `E2E_APP_PORT` is always included.
  - `E2E_BACKEND_PORT` is included only when `resolveBackendDemoCommand()` returns a command.
- Port check loop: for each own port whose placeholder appears in `given`, it exits with code 1 and an error naming the folder holding the port if something already answers there.
- Spawn: applies `withPorts` to each argument, then spawns the command with `stdio: 'inherit'`. It forwards `SIGTERM` and `SIGINT` to the child and exits with the child's exit code (1 if none).

## Relationships
- `./ports`: provides `appPort`, `backendPort` (port getters) and `withPorts` (the placeholder substitution applied to each argument).
- `../pairing/paired-backend-path`: `resolveBackendDemoCommand()` decides whether the backend port counts as one this run starts itself (the `BACKEND_DEMO_COMMAND` case).

## Notes
- The check exists because `start-server-and-test` waits for a URL, not for its own server. A stale server from another checkout would otherwise be tested without any warning.
- A backend already listening on its port is expected, and not an error, when no backend demo command is configured.
- A port is only checked if its placeholder appears in the arguments.
- `folderOfListener` uses `readlinkSync` without a guard, so it can throw if `/proc/<pid>/cwd` is unreadable. In that case the wrapper fails with an exception instead of printing the friendly message.
- Ports are read from `.env` by the same mechanism as `run-shards.ts`, which the source comment cites.

---
source: scripts/e2e/with-ports.ts
source_sha256: b492dd480e03da785b50d6c77e5b23748c0ca942c40712c78b234d67095dd71e
context_sha256: 288396428fdfe900b4a08bc2bdaee830b6ec133397054b1929c248d3ac222585
generated_at: 2026-12-29T05:03:50.355535+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/with-ports.ts

## Purpose
A small CLI wrapper that runs a command after substituting the e2e port placeholders (`{E2E_APP_PORT}`, `{E2E_BACKEND_PORT}`) in its arguments with values from `.env`. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults, so scripts such as `start-server-and-test` URLs and `vite preview --port` use placeholders. The wrapper also refuses to run if a port it is about to use is already answering, so specs don't silently hit another checkout's server.

## Key elements
- **`process.loadEnvFile()`**: loads `.env` into `process.env`. A missing file is ignored, since CI passes env directly.
- **`given`**: the raw command-line arguments (`process.argv.slice(2)`), placeholders included.
- **`answers(port)`**: resolves `true` if a TCP connection to `localhost:port` succeeds, otherwise `false`. It uses `localhost`, so it covers IPv4 and IPv6.
- **`folderOfListener(port)`**: finds the listener's working directory for the error message. It runs `ss -ltnpH`, extracts the pid, and reads `/proc/<pid>/cwd`. It returns `'an unknown folder'` if no pid is found. It works on Linux only, and only for the current user's processes.
- **`ownPorts`**: the ports this run will start its own server on. `E2E_APP_PORT` is always included. `E2E_BACKEND_PORT` is included only when `resolveBackendDemoCommand()` returns a command.
- **Port check loop**: for each own port whose `{NAME}` placeholder appears in the arguments, it exits with code 1 and an error naming the folder if the port already answers.
- **Command execution**: applies `withPorts` to each argument, then spawns the first one as the command with `stdio: 'inherit'`.
- **Signal and exit handling**: `SIGTERM` and `SIGINT` are forwarded to the child. On `close`, the wrapper exits with the child's exit code, or 1 if there is none.

## Relationships
- `scripts/e2e/ports.ts`: provides `appPort` and `backendPort` (called as functions to get the port numbers) and `withPorts`, which does the placeholder substitution.
- `scripts/pairing/paired-backend-path.ts`: provides `resolveBackendDemoCommand()`. Its result decides whether the backend port counts as one the run starts itself.

## Notes
- A backend already listening on its port is not an error when no demo command is configured. That case is what the run expects.
- The port check only covers ports whose placeholder appears in the given arguments.
- The check detects a listener but not who owns it, so `folderOfListener` is best effort. It depends on `ss` and `/proc`, and `readlinkSync` could throw if the process isn't readable.
- Documented further in `docs/build/run-locally.md#e2e-ports`.

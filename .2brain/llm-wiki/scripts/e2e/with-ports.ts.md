---
source: scripts/e2e/with-ports.ts
source_sha256: 10c055cef0d5be32feaa2f0fc6ad6e138f3f3b0b22dfaa0a7f349f5a66685c5d
context_sha256: e17ee65f90923e65da3ba8141aa4b6a99824a3c9062119265c58f64f8b866969
generated_at: 2026-12-14T07:51:32.920370+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/with-ports.ts

## Purpose
A small CLI wrapper that runs a command with the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` replaced by real values. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults. Scripts that need a port (e.g. `start-server-and-test` URLs, `vite preview --port`) therefore write a placeholder, and this wrapper fills it in before running the command unchanged.

## Key elements
- **`.env` loading**: calls `process.loadEnvFile()` at startup. A missing `.env` is silently ignored, since CI supplies environment variables directly.
- **Argument substitution**: takes `process.argv.slice(2)`, maps every argument through `withPorts`, and treats the first result as the command and the rest as its arguments.
- **Child process**: starts the command with `spawn` and `stdio: 'inherit'`, so it uses the same terminal.
- **Signal forwarding**: `SIGTERM` and `SIGINT` received by this process are forwarded to the child with `child.kill(signal)`.
- **Exit code**: on the child's `close` event, exits with the child's exit code, or `1` if no code is available.

## Relationships
- Imports `withPorts` from `./ports` (`scripts/e2e/ports.ts`), which does the actual placeholder substitution. This file only applies it to each argument and handles the spawning.

## Notes
- Substitution applies to every argument, including the command name itself, because the command is taken from the mapped argument list.
- The command is spawned directly (no `shell` option), so shell syntax such as pipes or `&&` is not interpreted.

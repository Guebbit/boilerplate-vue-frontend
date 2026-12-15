---
source: scripts/e2e/with-ports.ts
source_sha256: 10c055cef0d5be32feaa2f0fc6ad6e138f3f3b0b22dfaa0a7f349f5a66685c5d
context_sha256: e17ee65f90923e65da3ba8141aa4b6a99824a3c9062119265c58f64f8b866969
generated_at: 2026-12-14T09:39:20.214364+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/with-ports.ts

## Purpose

A small CLI wrapper that runs another command after substituting the e2e port placeholders `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` in its arguments. `npm run` doesn't read `.env` and `package.json` scripts can't express defaults. This script lets scripts such as `start-server-and-test` URLs or `vite preview --port` name a port through a placeholder, and the real number is filled in at run time.

## Key elements

- **Env loading**: calls `process.loadEnvFile()` to load `.env` into `process.env`, as `run-shards.ts` does. A missing `.env` is silently ignored, since CI supplies the environment directly.
- **Argument substitution**: takes `process.argv.slice(2)` and maps each argument through `withPorts`. The first result is the command and the rest are its arguments.
- **Child process**: starts the command with `spawn` and `stdio: 'inherit'`, so it shares the terminal.
- **Signal forwarding**: `SIGTERM` and `SIGINT` received by this process are forwarded to the child with `child.kill(signal)`.
- **Exit code**: on the child's `close` event, exits with the child's exit code, or `1` if no exit code is reported.

## Relationships

- Imports `withPorts` from `scripts/e2e/ports.ts`, which does the actual placeholder replacement. This file only applies it to every argument, including the command itself, and handles process spawning.

## Notes

- The command name is also passed through `withPorts`, not just its arguments.
- `spawn` is called without a shell, so the command is executed directly and no shell expansion takes place.
- If the child is killed by a signal, no exit code is reported and the wrapper exits with `1`.

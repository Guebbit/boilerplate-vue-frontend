---
source: scripts/demo/run-backend.ts
source_sha256: 1c984ca6e3aaaacfcaf381ec8a2ec4c414e8bac371977e3e0e905de162e990e2
context_sha256: 18731c9740b0126d237bf82670540a816511b063d47a338d79cdef34667673cd
generated_at: 2026-12-14T07:44:57.505628+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/demo/run-backend.ts

## Purpose
A thin CLI wrapper (`npm run backend:demo`) that boots the paired backend's demo profile from this repo, so `start-server-and-test` (or a human) has one command with the backend path already resolved. It pins the backend to the e2e port and, when no demo command is configured, idles instead of exiting so the readiness wait still works.

## Key elements
- **`process.loadEnvFile()`** (top-level, in a try/catch): loads `.env` into `process.env` before the command is resolved. A missing `.env` is ignored, since CI passes `BACKEND_DEMO_COMMAND` directly.
- **`boot(argv)`**: creates a scratch directory, spawns the command with `stdio: 'inherit'`, forwards `SIGTERM`/`SIGINT` to the child, and on the child's `close` removes the scratch directory and exits with the child's code (`code ?? 1`).
- **Child environment** layered on `process.env`:
  - `TMPDIR` is the scratch directory.
  - `appOriginEnvironment()` supplies the app origin (the FE on `E2E_APP_PORT`), used for OAuth callbacks, emailed links and CORS.
  - `NODE_PORT` and `SERVER_PORT` are both set to `backendPort()` (Node twin and Laravel `artisan serve`).
  - `NODE_DEMO='true'` marks the instance as a throwaway demo.
  - `NODE_WEBHOOK_DEMO_SINK_URL` is `sinkUrlForPort(webhookSinkPort())`.
  - `ANTIBOT_BACKEND_ENV` is merged in only if `wantsAntibotBackend(process.argv.slice(2))`, i.e. `--antibot`.
- **Fallback branch**: if `resolveBackendDemoCommand()` returns nothing, it logs that `BACKEND_DEMO_COMMAND` is unset and runs a no-op `setInterval` so the process stays alive.

## Relationships
- `scripts/pairing/paired-backend-path.ts`: `resolveBackendDemoCommand` decides which backend and command to run, using the same sibling-checkout resolution as `check-spec-identity`.
- `scripts/demo/scratch-directory.ts`: `createDemoScratchDirectory` / `removeDemoScratchDirectory` manage the `TMPDIR` the backend's in-memory Mongo writes under.
- `scripts/e2e/ports.ts`: `backendPort`, `webhookSinkPort` and `appOriginEnvironment` supply the ports and app-origin env.
- `scripts/e2e/webhook-sink.ts`: `sinkUrlForPort` builds the webhook sink URL for the seeded subscription.
- `scripts/e2e/antibot-backend.ts`: `ANTIBOT_BACKEND_ENV` and `wantsAntibotBackend` provide the optional human-challenge provider switch.

## Notes
- The port is always `backendPort()`, never an inherited `NODE_PORT`. The readiness probe is a bare `GET` and can't tell the spawned demo backend from another backend already on :3000. The wrong one answering would run the suite against a live, unseeded backend.
- Idling when the command is unset is deliberate. `start-server-and-test` treats a start command that exits as a dead server and would abort before waiting on the backend someone has already started.
- Signals are forwarded so the backend can run its `mongod.stop()` and leave the scratch directory empty before removal.
- The `process.exit` is intentional and carries an eslint-disable, because the exit code is the wrapper's interface.
- The env and port conventions mirror `run-shards.ts`, `cypress.config.ts` and the `test:e2e:*` scripts in `package.json`, which point at the same ports.

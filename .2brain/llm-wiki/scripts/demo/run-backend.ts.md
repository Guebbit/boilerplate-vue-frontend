---
source: scripts/demo/run-backend.ts
source_sha256: 1c984ca6e3aaaacfcaf381ec8a2ec4c414e8bac371977e3e0e905de162e990e2
context_sha256: 18731c9740b0126d237bf82670540a816511b063d47a338d79cdef34667673cd
generated_at: 2026-12-14T09:32:38.346733+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/demo/run-backend.ts

## Purpose
A thin exec wrapper that boots the paired backend's demo profile from this repo (`npm run backend:demo`), so `start-server-and-test` or a human has a single command with the backend path already resolved. It uses the same sibling-checkout resolution as `check-spec-identity`, so both always agree on which backend the suite talks to.

## Key elements
- **`process.loadEnvFile()`** (top-level, in a try/catch) loads `.env` into `process.env` before the command is resolved. This is needed because `BACKEND_DEMO_COMMAND` usually lives there. A missing `.env` is ignored.
- **`boot(argv)`** does the following:
  - Creates a scratch directory and sets it as `TMPDIR` for the child.
  - Spawns the command with inherited stdio and an overridden environment (see Relationships).
  - Forwards `SIGTERM` and `SIGINT` to the child so its `mongod.stop()` can run.
  - On `close`, removes the scratch directory and exits with the child's code (`1` if null).
- **`demoCommand`** is the result of `resolveBackendDemoCommand()`. If set, `boot` runs it. If not, the script logs that `BACKEND_DEMO_COMMAND` is unset and idles on a no-op `setInterval`.

## Relationships
- `../pairing/paired-backend-path`: `resolveBackendDemoCommand()` supplies the command to run, driven by `BACKEND_DEMO_COMMAND`.
- `./scratch-directory`: `createDemoScratchDirectory()` and `removeDemoScratchDirectory()` give the backend's in-memory Mongo a private temp location instead of the machine's `/tmp`.
- `../e2e/ports`:
  - `backendPort()` is forced into both `NODE_PORT` and `SERVER_PORT`.
  - `appOriginEnvironment()` sets the frontend origin (the `E2E_APP_PORT` origin, used for OAuth callbacks, emailed links and CORS).
  - `webhookSinkPort()` supplies the webhook sink port.
- `../e2e/webhook-sink`: `sinkUrlForPort()` builds `NODE_WEBHOOK_DEMO_SINK_URL`, which the seeded subscription points at.
- `../e2e/antibot-backend`: if `wantsAntibotBackend()` returns true for the script's command-line arguments (`--antibot`), `ANTIBOT_BACKEND_ENV` is merged into the child's environment.

## Notes
- The port is pinned to `E2E_BACKEND_PORT` rather than any inherited `NODE_PORT`. The readiness probe is a bare `GET` and cannot tell the freshly spawned demo backend from some other backend already on `:3000`. If the wrong one answered, the suite would run against a live, unseeded backend instead of failing loudly.
- `NODE_PORT` is for the Node backend's `demo` script. `SERVER_PORT` is for Laravel's `artisan serve`.
- `NODE_DEMO=true` mirrors what `run-shards.ts` sets for its per-shard backends. Nothing in this file reads it.
- With `BACKEND_DEMO_COMMAND` unset, the process deliberately stays alive. `start-server-and-test` treats a start command that exits as a dead server and would abort. Idling lets its wait either succeed against an externally running backend or time out with a clear message.
- The `process.exit` is intentional, with an eslint-disable: the wrapper's exit code is its interface.

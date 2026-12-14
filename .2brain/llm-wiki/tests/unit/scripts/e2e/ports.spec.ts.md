---
source: tests/unit/scripts/e2e/ports.spec.ts
source_sha256: 2a21f1b7b5a96e9195ca0696fe9062b117600a6c29ded6e0eea10fcebef9906d
context_sha256: e17ee65f90923e65da3ba8141aa4b6a99824a3c9062119265c58f64f8b866969
generated_at: 2026-12-14T09:18:33.396785+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/ports.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/ports.ts`, the module that supplies every local e2e port from environment variables. They check that, with nothing set, each port falls back to the value the scripts and CI used before the variables existed. They also check that `.env-example` documents those same defaults, and that values set in the environment are read, validated and substituted correctly.

## Key elements
- `REPO_ROOT`: repo root, resolved four levels up from the test file. Used to locate `.env-example`.
- `READERS`: map of env variable name to its reader function. It covers `E2E_APP_PORT`, `E2E_BACKEND_PORT`, `E2E_SHARD_BACKEND_PORT_BASE`, `E2E_WEBHOOK_SINK_PORT`, `E2E_SHARD_SINK_PORT_BASE`, `E2E_ANALYTICS_SINK_PORT` and `E2E_LIVE_BACKEND_PORT`. Most tests iterate over it.
- `afterEach`: calls `vi.unstubAllEnvs()` so stubbed variables don't leak between tests.
- **"with nothing set"**
  - Each variable is stubbed to `''`. The test parses `E2E_*PORT* = <digits>` lines from `.env-example` and expects each one to equal the reader's default.
  - `withPorts('http://localhost:{E2E_APP_PORT} {E2E_BACKEND_PORT}')` yields `http://localhost:8085 3100`.
- **"with a port set"**
  - Every reader returns the stubbed value (`4321`) as a number, so ports are read at call time.
  - `withPorts` fills every `{E2E_*_PORT}` placeholder in a string and leaves unknown ones such as `{OTHER}` untouched.
  - `appOriginEnvironment()` returns `NODE_FRONTEND_URL` and `NODE_CORS_ORIGIN`, both set to `http://localhost:<app port>`.
  - `backendOrigin()` returns `http://localhost:<backend port>`.
  - `abc`, `0`, `70000` and `80.5` make `appPort()` throw an error mentioning `E2E_APP_PORT`.

## Relationships
- Imports `analyticsSinkPort`, `appOriginEnvironment`, `appPort`, `backendOrigin`, `backendPort`, `liveBackendPort`, `shardBackendPortBase`, `shardSinkPortBase`, `webhookSinkPort` and `withPorts` from `scripts/e2e/ports.ts`, and exercises them directly.
- Reads the repo's `.env-example` from disk to keep it in sync with the defaults in `ports.ts`.

## Notes
- Defaults are exercised by stubbing variables to an empty string, so an empty value is treated as unset.
- Invalid values throw rather than falling back to the default. The test title gives the reason: "a typo must not run on the default".
- The `.env-example` regex requires the exact format `NAME = 1234` with spaces around `=`. A line in another format would count as undeclared and fail the test.
- Only `appPort` is tested for invalid values. The other readers are not.

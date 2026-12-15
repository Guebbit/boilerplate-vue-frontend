---
source: tests/unit/scripts/e2e/ports.spec.ts
source_sha256: 2a21f1b7b5a96e9195ca0696fe9062b117600a6c29ded6e0eea10fcebef9906d
context_sha256: e17ee65f90923e65da3ba8141aa4b6a99824a3c9062119265c58f64f8b866969
generated_at: 2026-12-14T12:34:34.837412+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/ports.spec.ts

## Purpose
Vitest unit tests for `scripts/e2e/ports.ts`, the module that supplies every local e2e port from environment variables. The tests check that, with nothing set, each port equals the value CI and the scripts used before the variables existed. They also check that `.env-example` documents those same defaults, that values are read at call time, and that invalid values are rejected.

## Key elements
- `REPO_ROOT`: the repo root, resolved four directories above the spec file. It is used to find `.env-example`.
- `READERS`: a map from each env variable to its reader function. The variables are `E2E_APP_PORT`, `E2E_BACKEND_PORT`, `E2E_SHARD_BACKEND_PORT_BASE`, `E2E_WEBHOOK_SINK_PORT`, `E2E_SHARD_SINK_PORT_BASE`, `E2E_ANALYTICS_SINK_PORT` and `E2E_LIVE_BACKEND_PORT`. Several tests iterate over this map.
- `afterEach`: calls `vi.unstubAllEnvs()` so stubbed env vars don't leak between tests.
- **"with nothing set"**
  - Blanks every variable with `vi.stubEnv(name, '')`. It parses `E2E_*PORT*` = `<digits>` lines out of `.env-example` with a regex. It asserts each declared value equals what the matching reader returns.
  - Asserts that `withPorts('http://localhost:{E2E_APP_PORT} {E2E_BACKEND_PORT}')` returns `http://localhost:8085 3100`.
- **"with a port set"**
  - `it.each` over `READERS` stubs `4321` and expects each reader to return the number `4321`.
  - `withPorts` replaces every `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholder in a string and leaves other placeholders such as `{OTHER}` untouched.
  - `appOriginEnvironment()` returns `NODE_FRONTEND_URL` and `NODE_CORS_ORIGIN`, both set to `http://localhost:<app port>`. `backendOrigin()` returns `http://localhost:<backend port>`.
  - `appPort()` throws an error mentioning `E2E_APP_PORT` for `abc`, `0`, `70000` and `80.5`.

## Relationships
- Imports `appPort`, `backendPort`, `shardBackendPortBase`, `webhookSinkPort`, `shardSinkPortBase`, `analyticsSinkPort`, `liveBackendPort`, `withPorts`, `appOriginEnvironment` and `backendOrigin` from `scripts/e2e/ports.ts`. That module is the only code under test.
- Reads the repo's `.env-example` from disk, so that file must keep declaring each port as `E2E_..._PORT... = <number>`.

## Notes
- The `.env-example` regex needs exactly ` = ` with spaces around the equals sign and a purely numeric value. A differently formatted line is treated as undeclared and fails the test.
- Invalid values are tested only through `appPort`, not through the other readers.
- The comment in the test says a typo must not silently fall back to the default. Setting a variable to an empty string is how the tests select the default.

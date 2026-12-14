---
source: scripts/e2e/ports.ts
source_sha256: 78c3ef3fbf712b1222149cf5460d795a122c58ecc0840878fffc2501c310c033
context_sha256: 370ef39fc8d0d53aa5f48af7011ebf85ed08ea6145dd1887304515f8b0409536
generated_at: 2026-12-14T07:48:42.924479+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/ports.ts

## Purpose
Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time rather than import time, because launchers load `.env` after their imports have run.

## Key elements
- `portFrom(name, fallback)` (private): returns the env var as a port, or the fallback when unset or empty. Throws `[e2e-ports] NAME=value is not a port (1-65535)` for non-integer or out-of-range values, so a typo never silently falls back to the default.
- `appPort()` / `appOrigin()`: the preview or dev server serving the built app (Cypress' `baseUrl`); `E2E_APP_PORT`, default 8085. `appOrigin()` returns `http://localhost:<port>`.
- `backendPort()` / `backendOrigin()`: the throwaway demo backend of a single-process run; `E2E_BACKEND_PORT`, default 3100.
- `shardBackendPortBase()`: first demo-backend port of a sharded run (shard N uses base + N); `E2E_SHARD_BACKEND_PORT_BASE`, default 3101.
- `webhookSinkPort()`: the webhook sink hosted by one Cypress process; `E2E_WEBHOOK_SINK_PORT`, default 3200.
- `shardSinkPortBase()`: first webhook sink port of a sharded run (shard N uses base + N); `E2E_SHARD_SINK_PORT_BASE`, default 3201.
- `liveBackendPort()`: the live backend (`npm run host -- e2e:live`); `E2E_LIVE_BACKEND_PORT`, default 3000.
- `analyticsSinkPort()`: the Lighthouse audit's local analytics sink; `E2E_ANALYTICS_SINK_PORT`, default 3190.
- `withPorts(argument)`: replaces `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders in an npm script argument with the resolved ports.
- `appOriginEnvironment()`: returns `NODE_FRONTEND_URL` and `NODE_CORS_ORIGIN`, both set to the app origin, for a demo backend's environment.

## Relationships
- `scripts/e2e/with-ports.ts`: uses `withPorts` to fill the placeholders that npm scripts can't resolve themselves (they can't read `.env` or apply defaults).
- `scripts/e2e/run-shards.ts`: the sharded run, which uses the shard base ports (backend N = base + N, sink N = base + N) and sets the webhook sink port per shard process.
- `scripts/demo/run-backend.ts`: starts the demo backend, which needs the app origin (see `appOriginEnvironment`).
- `cypress.config.ts`: the app port is Cypress' `baseUrl`, and the webhook sink port is for the sink a Cypress process hosts.
- `scripts/lighthouse/*` (`analytics-sink.ts`, `audit-environment.ts`, `build.ts`, `collect.ts`, `run.ts`): the Lighthouse audit is a single-process run that shares the app and backend ports and uses `analyticsSinkPort()` for its sink.
- `tests/unit/scripts/e2e/ports.spec.ts`: unit tests for this module.

## Notes
- Never cache these values at module load; call the functions when the port is needed.
- The single-process backend default (3100) deliberately avoids :3000, the dev backend's port and the likeliest to be taken. It also sits below the shards' base (3101), so the two schemes never overlap.
- `liveBackendPort()` must match the paired backend's own `NODE_PORT`. The live Umami and Mailpit ports (`UMAMI_PORT`, `MAILPIT_UI_PORT`) belong to the backend compose and are read by the live recipe and workflow, not by this file.

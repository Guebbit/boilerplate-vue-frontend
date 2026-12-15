---
source: scripts/e2e/ports.ts
source_sha256: 78c3ef3fbf712b1222149cf5460d795a122c58ecc0840878fffc2501c310c033
context_sha256: 370ef39fc8d0d53aa5f48af7011ebf85ed08ea6145dd1887304515f8b0409536
generated_at: 2026-12-14T09:36:21.301160+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/ports.ts

## Purpose
Single source of truth for every port a local e2e run listens on. Each port comes from its own environment variable (documented in `.env-example` under "e2e ports"), with today's number as the default. Values are read at call time, not import time, because launchers load `.env` after their imports have run.

## Key elements
- `portFrom(name, fallback)` (private): returns the env var as a port, or the fallback when unset or empty. Throws `[e2e-ports] NAME=value is not a port (1-65535)` for non-integer or out-of-range values, so a typo never silently falls back to the default.
- `appPort()` / `appOrigin()`: the preview/dev server serving the built app (Cypress' `baseUrl`). Var `E2E_APP_PORT`, default 8085. The origin is `http://localhost:<port>`.
- `backendPort()` / `backendOrigin()`: the demo backend of a single-process run (serial, antibot, visual, dev, lighthouse). Var `E2E_BACKEND_PORT`, default 3100. It deliberately avoids 3000.
- `shardBackendPortBase()`: first demo backend port of a sharded run (shard N uses base + N). Var `E2E_SHARD_BACKEND_PORT_BASE`, default 3101.
- `webhookSinkPort()`: webhook sink hosted by one Cypress process. Var `E2E_WEBHOOK_SINK_PORT`, default 3200.
- `shardSinkPortBase()`: first webhook sink port of a sharded run (shard N uses base + N). Var `E2E_SHARD_SINK_PORT_BASE`, default 3201.
- `liveBackendPort()`: the live backend used by `npm run host -- e2e:live`. Var `E2E_LIVE_BACKEND_PORT`, default 3000. It must match the paired backend's `NODE_PORT`.
- `analyticsSinkPort()`: the Lighthouse audit's local analytics sink. Var `E2E_ANALYTICS_SINK_PORT`, default 3190.
- `withPorts(argument)`: replaces the `{E2E_APP_PORT}` and `{E2E_BACKEND_PORT}` placeholders in an npm script argument with the resolved ports.
- `appOriginEnvironment()`: returns `{ NODE_FRONTEND_URL, NODE_CORS_ORIGIN }`, both set to the app origin, for a demo backend to use.

## Relationships
The neighbors are the consumers of these helpers or the tests for them. The file itself imports nothing.
- `scripts/e2e/with-ports.ts` fills the placeholders in npm script arguments via `withPorts`.
- `scripts/e2e/run-shards.ts` handles the per-shard backend and sink ports, built from the two base ports.
- `scripts/demo/run-backend.ts` starts the demo backend.
- `cypress.config.ts` supplies Cypress' `baseUrl` and the webhook sink.
- `scripts/lighthouse/*` (`analytics-sink.ts`, `audit-environment.ts`, `build.ts`, `collect.ts`, `run.ts`) cover the Lighthouse audit's app, backend and analytics sink ports.
- `tests/unit/scripts/e2e/ports.spec.ts` unit-tests this module.

## Notes
- npm scripts cannot read `.env` or apply defaults, which is why they use `{...}` placeholders that `with-ports.ts` resolves.
- Single-process backend (3100) sits below the shard bases (3101+), so the two schemes never overlap.
- The live Umami and Mailpit ports are the backend compose's `UMAMI_PORT` and `MAILPIT_UI_PORT`. They are read by the live recipe and workflow, not by this file.

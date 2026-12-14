---
source: scripts/lighthouse/analytics-sink.ts
source_sha256: edd74d60f91f73fa55d09070b43e6c51119e570363c39d94983dd43ee1206849
context_sha256: 21bd8a463b94144daee5f7612b9c8543db4053359ab376d461126da06437c2f9
generated_at: 2026-12-14T07:54:22.778344+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/analytics-sink.ts

## Purpose
A local HTTP server that stands in for Faro's collector and Umami's script host during a Lighthouse audit. With the audit build's `VITE_FARO_URL` / `VITE_UMAMI_SRC` pointed at it, the consent banner shows and Faro boots as on a first visit, while nothing leaves the machine. Reasoning is documented in `docs/understand/tours.md`.

## Key elements
- `sinkCollectUrl(port)`: returns `http://127.0.0.1:<port>/collect`, for the audit build's `VITE_FARO_URL`.
- `sinkScriptUrl(port)`: returns `http://127.0.0.1:<port>/script.js`, for the audit build's `VITE_UMAMI_SRC`.
- `startAnalyticsSink(port = analyticsSinkPort())`: starts the server on `127.0.0.1` and returns a `Promise<Server>`. It rejects with the listen error, e.g. `EADDRINUSE` if the port is taken.

## Behavior
- Every response carries `access-control-allow-origin: *` and `access-control-allow-methods: POST, GET, OPTIONS`.
- If the request has `access-control-request-headers`, those headers are echoed back in `access-control-allow-headers`, so preflights succeed.
- `GET /script.js` returns `200` with `content-type: text/javascript` and an empty body.
- Any other request has its body drained and is answered `204` once the body ends.

## Relationships
- `scripts/e2e/ports.ts`: supplies `analyticsSinkPort()`, the default port.
- `scripts/lighthouse/audit-environment.ts` and `scripts/lighthouse/run.ts`: neighbors in the dependency graph. The URL helpers and `startAnalyticsSink` are the exports they would use to build the audit and start the sink. The file itself doesn't show which of them calls what.
- `tests/unit/scripts/lighthouse/analytics-sink.spec.ts`: the unit test for this module.

## Notes
- The server binds to `127.0.0.1` only, so it is never reachable from another machine.
- The CORS handling is needed because Faro posts JSON cross-origin, which triggers a browser preflight.
- The sink does not inspect or store request bodies. Any method and path other than `GET /script.js` gets `204`.

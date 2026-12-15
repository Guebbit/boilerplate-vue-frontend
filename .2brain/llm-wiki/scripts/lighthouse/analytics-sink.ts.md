---
source: scripts/lighthouse/analytics-sink.ts
source_sha256: edd74d60f91f73fa55d09070b43e6c51119e570363c39d94983dd43ee1206849
context_sha256: 21bd8a463b94144daee5f7612b9c8543db4053359ab376d461126da06437c2f9
generated_at: 2026-12-14T09:42:18.416429+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/lighthouse/analytics-sink.ts

## Purpose
A local HTTP server that stands in for Faro's collector and Umami's script host during a Lighthouse audit. With the audit build's `VITE_FARO_URL` / `VITE_UMAMI_SRC` pointed at it, the consent banner shows and Faro boots as on a first visit, while no data leaves the machine.

## Key elements
- `sinkCollectUrl(port)`: returns `http://127.0.0.1:<port>/collect`, for the audit build's `VITE_FARO_URL`.
- `sinkScriptUrl(port)`: returns `http://127.0.0.1:<port>/script.js`, for the audit build's `VITE_UMAMI_SRC`.
- `startAnalyticsSink(port = analyticsSinkPort())`: starts the server and returns a `Promise<Server>`. It rejects with the listen error (e.g. `EADDRINUSE`) if the port is taken.

## Relationships
- `scripts/e2e/ports.ts`: supplies `analyticsSinkPort()`, the default port for `startAnalyticsSink`.
- `scripts/lighthouse/run.ts` and `scripts/lighthouse/audit-environment.ts`: related through the dependency graph. The file content shows only that the URL helpers and the starter are exported for this kind of consumer, not how they are used.
- `tests/unit/scripts/lighthouse/analytics-sink.spec.ts`: the unit spec for this module.

## Notes
- Every response carries CORS headers: `access-control-allow-origin: *` and `access-control-allow-methods: POST, GET, OPTIONS`. If the request has `access-control-request-headers`, they are echoed back as `access-control-allow-headers`. This is needed because Faro posts JSON cross-origin, so the browser sends a preflight.
- `GET /script.js` returns `200` with `text/javascript` and an empty body. Every other request has its body drained and gets `204`, regardless of path.
- The server binds to `127.0.0.1` only, so it is never reachable from another machine.

---
source: tests/unit/scripts/lighthouse/analytics-sink.spec.ts
source_sha256: 70a6a2bb325f304db5853b05e39f28232d16cee9f5cee12b2649147a866529b0
context_sha256: f7166570e44944733d2801c330e86d943ebc1ce231bb3930aac1fdb507686155
generated_at: 2026-12-14T09:22:41.352677+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/analytics-sink.spec.ts

## Purpose
Vitest unit tests for `startAnalyticsSink` from `scripts/lighthouse/analytics-sink.ts`. The sink is a real loopback HTTP listener that answers analytics posts with nothing. The tests start it on a real port and exercise it with `fetch`.

## Key elements
- `beforeEach` hook: registers an MSW handler on the shared `server` that matches `http://127.0.0.1:<port>/...` for all methods and returns `passthrough()`. Without it, the shared MSW server would refuse the real loopback calls.
- Test "answers a POST with 204 and the script with an empty 200": starts the sink on port 0 and checks that:
  - the bound address is `127.0.0.1`;
  - `POST /collect` returns 204;
  - `GET /script.js` returns 200 with an empty body.
- Test "sends CORS headers on every answer, echoing the preflight request headers": checks that:
  - a POST response has `access-control-allow-origin: *`;
  - an `OPTIONS` preflight returns 204 with `access-control-allow-origin: *`;
  - the preflight's `access-control-allow-headers` echoes the request's `access-control-request-headers` value (`content-type,x-faro-session-id`).
- Test "rejects when the port is taken": starting a second sink on a port already in use rejects with an error matching `/EADDRINUSE/`.

## Relationships
- `scripts/lighthouse/analytics-sink.ts`: the unit under test. The tests rely on `startAnalyticsSink(port)` resolving to a server whose `address()` returns an `AddressInfo` and which has `close()`.
- `tests/support/unit/msw-server.ts`: provides the shared MSW `server` that the spec imports and adds a per-test passthrough override to.

## Notes
- Each test starts the sink on port `0`, so the OS picks a free port. The port is read from `sink.address()`.
- Every test closes the sink in a `finally` block, so a failed assertion doesn't leak the listener.
- The passthrough handler is registered in `beforeEach` and applies to every test in the file.

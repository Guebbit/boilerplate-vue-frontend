---
source: tests/unit/scripts/lighthouse/analytics-sink.spec.ts
source_sha256: 70a6a2bb325f304db5853b05e39f28232d16cee9f5cee12b2649147a866529b0
context_sha256: f7166570e44944733d2801c330e86d943ebc1ce231bb3930aac1fdb507686155
generated_at: 2026-12-14T12:38:48.413254+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/lighthouse/analytics-sink.spec.ts

## Purpose
Vitest unit tests for `startAnalyticsSink` from `scripts/lighthouse/analytics-sink.ts`. They check that the sink is a loopback-only HTTP listener that answers analytics posts with no content, serves an empty script, sends CORS headers, and rejects when its port is already in use.

## Key elements
- **`beforeEach` passthrough**: registers an MSW handler on the shared `server`. It matches `http://127.0.0.1:<port>/…` and calls `passthrough()`. The sink is a real listener, so the shared MSW server would otherwise refuse these requests.
- **Test "answers a POST with 204 and the script with an empty 200"**:
  - Starts the sink on port `0`, so the OS picks a free port.
  - Asserts the bound address is `127.0.0.1`.
  - Asserts `POST /collect` returns `204`.
  - Asserts `GET /script.js` returns `200` with an empty body.
- **Test "sends CORS headers on every answer, echoing the preflight request headers"**:
  - Asserts a POST response carries `access-control-allow-origin: *`.
  - Sends an `OPTIONS` preflight with `access-control-request-headers: content-type,x-faro-session-id`.
  - Asserts the preflight returns `204`, allow-origin `*`, and `access-control-allow-headers` equal to the requested headers.
- **Test "rejects when the port is taken"**: starts a sink, then calls `startAnalyticsSink` with the same port. It expects a rejection matching `/EADDRINUSE/`.

## Relationships
- `scripts/lighthouse/analytics-sink.ts`: the module under test. The tests call its `startAnalyticsSink` and use the result as a Node server: `.address()` (cast to `AddressInfo`) and `.close()`.
- `tests/support/unit/msw-server.ts`: supplies the shared MSW `server`. The spec adds a per-test handler to it so loopback traffic bypasses MSW.

## Notes
- Each test closes its sink in a `finally` block, so a failed assertion doesn't leak a listener.
- The tests run real `fetch` calls against a real socket and don't mock the sink.

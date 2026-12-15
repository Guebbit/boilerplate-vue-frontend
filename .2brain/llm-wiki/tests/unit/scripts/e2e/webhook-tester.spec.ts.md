---
source: tests/unit/scripts/e2e/webhook-tester.spec.ts
source_sha256: 98da67f33f043397d96a3af6206b9088725a9074124d02b46ae544edbbbac1fd
context_sha256: 20dd705adbbc1308202ddd084ea276747c1297cb1be9746dada0dc0562e8f1b2
generated_at: 2026-12-14T12:36:17.875170+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/webhook-tester.spec.ts

## Purpose
Unit spec for `readWebhookTester` from `scripts/e2e/webhook-tester.ts`. It checks that the reader fetches a webhook tester session's captured requests over HTTPS and returns them in the sink's shape. The tests run against a real TLS listener on loopback, using the committed test leaf certificate.

## Key elements
- **`beforeEach` MSW passthrough**: adds a handler to the shared MSW server that passes through only `https://127.0.0.1:<port>/` URLs. This avoids a global loopback exemption, which would hide stray calls.
- **`fakeTester(status, body)`**: starts an `node:https` server on `127.0.0.1` with an ephemeral port. It uses `WEBHOOK_SINK_TLS.cert` and `.key`. It answers every request with the given status and JSON body, and echoes the requested path in an `X-Asked` response header. It resolves with the server's `https://127.0.0.1:<port>` origin.
- **`afterEach`**: closes the fake server, if one is open, and clears the reference.
- **Test cases** (in `describe('readWebhookTester')`):
  - Takes the session from the last path segment of the address. Returns requests oldest first (ordered by `captured_at_unix_milli`), with lower-cased header names. The first result is expected to match `{ path: '/session-1', body: '{"n":1}' }`, with the body decoded from `request_payload_base64`.
  - A 404 response is read as an empty list (a session not yet created).
  - Any status other than 200 or 404 (tested with 500) rejects with an error matching `answered 500 for .*/api/session/broken/requests`.

## Relationships
- **`scripts/e2e/webhook-tester.ts`**: the module under test, which supplies `readWebhookTester`.
- **`scripts/e2e/webhook-tls.ts`**: supplies `WEBHOOK_SINK_TLS`, whose cert and key the fake server uses.
- **`tests/support/unit/msw-server.ts`**: supplies the shared MSW `server`. The spec adds a per-test passthrough handler to it.

## Notes
- The header comment says the reader should trust only the test CA when speaking HTTPS to the listener.
- The `X-Asked` header is set by the fake server, but none of the three tests reads it. The path check instead goes through the error message in the 500 case.
- The fake server's origin has no trailing path, so each test appends the session segment itself (e.g. `${origin}/session-1`).

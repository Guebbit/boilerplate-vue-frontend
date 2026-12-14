---
source: tests/unit/scripts/e2e/webhook-tester.spec.ts
source_sha256: 98da67f33f043397d96a3af6206b9088725a9074124d02b46ae544edbbbac1fd
context_sha256: 20dd705adbbc1308202ddd084ea276747c1297cb1be9746dada0dc0562e8f1b2
generated_at: 2026-12-14T09:20:10.543313+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/webhook-tester.spec.ts

## Purpose
Unit spec for `readWebhookTester` from `scripts/e2e/webhook-tester.ts`. It checks that the reader fetches the tester's captured requests over HTTPS and returns them in the webhook sink's shape. The spec runs against a real loopback TLS listener rather than a mock, so the HTTPS and CA-trust behavior is actually exercised.

## Key elements
- `beforeEach` hook: adds an MSW handler that passes through requests matching `https://127.0.0.1:<port>/`, so the shared MSW server doesn't block the fake tester.
- `fakeTester(status, body)`: starts an `https` server on `127.0.0.1` with an OS-assigned port. It uses the committed test leaf cert and key from `WEBHOOK_SINK_TLS`. It answers every request with the given status and a JSON body, and echoes the requested URL in an `X-Asked` header. It resolves to the server's `https://127.0.0.1:<port>` origin.
- `afterEach` hook: closes the fake server, if one was started, and clears the reference.
- Test cases for `readWebhookTester`:
  - Given `<origin>/session-1`, it reads the session named by the last path segment. Results come back oldest first, by `captured_at_unix_milli`. Header names are lower-cased (`webhook-id`). The first result has `path: '/session-1'` and the base64 payload decoded into `body`.
  - A 404 from the tester (session not created yet) returns `[]`.
  - Any status other than 200 or 404 (500 is tested) rejects with an error matching `answered 500 for .*/api/session/broken/requests`. This pins the API address in the message.

## Relationships
- `scripts/e2e/webhook-tester.ts`: the module under test, which provides `readWebhookTester`.
- `scripts/e2e/webhook-tls.ts`: provides `WEBHOOK_SINK_TLS`, whose `cert` and `key` the fake server uses. The file's header says the reader should trust only the test CA.
- `tests/support/unit/msw-server.ts`: provides the shared MSW `server`. The spec adds a narrow passthrough handler to it for loopback HTTPS origins.

## Notes
- The passthrough is deliberately limited to `https://127.0.0.1:<port>/`. A blanket loopback exemption would hide stray network calls.
- Only one fake server is tracked at a time, through a module-level variable.
- The `X-Asked` header is set by the fake server. The visible tests assert the requested path through the error message rather than by reading this header.

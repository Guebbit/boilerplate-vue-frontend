---
source: tests/unit/scripts/e2e/webhook-sink.spec.ts
source_sha256: bb32a4d1c794ca43943f78d3e4f9060e6abc82c7d991fabe9969b1cb68526be5
context_sha256: 06afbe76a12a604066632b06ed560fe48635e13096ee12160a328d1438707011
generated_at: 2026-12-14T09:20:03.594416+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/webhook-sink.spec.ts

## Purpose
Unit tests for `scripts/e2e/webhook-sink.ts`, the HTTPS receiver that the demo profile's replayed webhook deliveries land on. The tests use a real listener on a real port rather than a stub, and check the sink's Standard Webhooks signature verification and its request recording and response behavior.

## Key elements
- `sign(id, timestamp, body)`: test helper that builds a `v1,<base64 HMAC-SHA256>` signature over `id.timestamp.body`. It uses the key from `DEMO_WEBHOOK_SECRET` with the `whsec_` prefix stripped and base64-decoded.
- `deliver(port, body, signature, path = '/session-id')`: test helper that POSTs to the sink over `node:https`. It sends the `webhook-id`, `webhook-timestamp` and `webhook-signature` headers and trusts only `WEBHOOK_SINK_TLS.ca`. It resolves with the response status code.
- `describe('verifiesStandardWebhook')`: covers these cases:
  - A valid signature is accepted.
  - One matching entry among several space-separated entries is accepted, as in a key rotation.
  - A different body, id or timestamp is refused.
  - A missing header, a `v2` scheme and a too-short signature are refused.
- `describe('the sink URL')`: `sinkUrlForPort(3201)` returns `https://127.0.0.1:3201`, the loopback literal and never a hostname.
- `describe('startWebhookSink')`: starts the sink on port 0 and closes it in `afterEach`. It covers three behaviors:
  - **Recording:** `requests()` records each delivery with its `path`, `body`, `headers` and `signatureValid` verdict, a good signature giving `true` and a forged one `false`. `clear()` empties the list.
  - **Status codes:** a path containing `dead` gets 503 and any other path gets 200.
  - **Port conflict:** starting a second sink on a port that is already taken rejects.

## Relationships
- `scripts/e2e/webhook-sink.ts`: the module under test. It supplies `DEMO_WEBHOOK_SECRET`, `sinkUrlForPort`, `startWebhookSink`, `verifiesStandardWebhook` and the `WebhookSink` type.
- `scripts/e2e/webhook-tls.ts`: supplies `WEBHOOK_SINK_TLS`. Its `ca` is the only trust root the test client uses, so a completed handshake shows the sink serves the leaf certificate signed by that CA.

## Notes
- The tests send real HTTPS requests to a sink on an OS-assigned port (`startWebhookSink(0)`), so no port is hard-coded.
- The `ca` option replaces Node's default roots, which mirrors how the demo backend connects.
- Forged signatures are still recorded and answered with 200. The verdict is stored in `signatureValid` and is not enforced through the status code.

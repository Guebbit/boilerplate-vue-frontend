---
source: tests/unit/scripts/e2e/webhook-sink.spec.ts
source_sha256: bb32a4d1c794ca43943f78d3e4f9060e6abc82c7d991fabe9969b1cb68526be5
context_sha256: 06afbe76a12a604066632b06ed560fe48635e13096ee12160a328d1438707011
generated_at: 2026-12-14T12:36:11.255566+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/unit/scripts/e2e/webhook-sink.spec.ts

## Purpose
Unit tests for `scripts/e2e/webhook-sink.ts`, the receiver that the demo profile's replayed webhook deliveries land on. The tests cover its Standard Webhooks signature check and run against a real HTTPS listener on a real port instead of a stub.

## Key elements
- **`sign(id, timestamp, body)`**: a test helper that signs the way the backend does. It computes an HMAC-SHA256 over `id.timestamp.body`, keyed with the base64-decoded `DEMO_WEBHOOK_SECRET` (the `whsec_` prefix removed). It returns `v1,<base64>`.
- **`deliver(port, body, signature, path = '/session-id')`**: a test helper that POSTs over `node:https` with the three `webhook-id`, `webhook-timestamp` and `webhook-signature` headers. It trusts only `WEBHOOK_SINK_TLS.ca`, so a completed handshake shows the sink serves the leaf signed by that CA. It resolves with the response status.
- **`describe('verifiesStandardWebhook')`**:
  - accepts a valid signature;
  - accepts one matching entry among several space-separated signatures, as a key rotation sends;
  - refuses a changed body, id or timestamp;
  - refuses a missing signature header, a `v2,` scheme and a short or invalid `v1,` signature.
- **`describe('the sink URL')`**: `sinkUrlForPort(3201)` must be `https://127.0.0.1:3201`, the loopback literal and never a hostname.
- **`describe('startWebhookSink')`**: starts the sink on port 0 and closes it in `afterEach`.
  - It records each request with its `path`, `body`, `headers` and `signatureValid` verdict. `clear()` empties the record.
  - A forged signature is still recorded, with `signatureValid: false`. A valid delivery gets a 200.
  - A path containing `dead` (e.g. `/in4-dead`) returns 503, like a receiver that is down. Other paths return 200.
  - Starting a second sink on a port already in use rejects.

## Relationships
- **`scripts/e2e/webhook-sink.ts`**: the module under test. The file imports `DEMO_WEBHOOK_SECRET`, `sinkUrlForPort`, `startWebhookSink`, `verifiesStandardWebhook` and the `WebhookSink` type from it.
- **`scripts/e2e/webhook-tls.ts`**: supplies `WEBHOOK_SINK_TLS`. Its `ca` is the only trust root the test client uses when connecting to the sink.

## Notes
- The tests use port `0` so the OS assigns a free port, and read `sink.port` from the result.
- The `it.each` refusal cases all sign `msg_1`, `1` and the original body, then send altered values. Only the altered field differs.

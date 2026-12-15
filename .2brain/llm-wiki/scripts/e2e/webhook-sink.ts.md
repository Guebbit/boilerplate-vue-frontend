---
source: scripts/e2e/webhook-sink.ts
source_sha256: 4df6477d9cf801c56c53641c93b36403b46b8c14df2a5feba5cbaf0d9c71b85a
context_sha256: 283c58bc32665f475c36fccef526d714b29e4f6af8987715ccb88c23168b6713
generated_at: 2026-12-14T09:38:53.606796+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-sink.ts

## Purpose
An HTTPS webhook receiver hosted inside the Cypress node process for the demo profile. The demo backend has no message broker, but an admin can replay a delivery, which POSTs synchronously to the subscription URL (`NODE_WEBHOOK_DEMO_SINK_URL`). This file is the listener behind that URL, so specs can read what arrived and check its signature. It exists because the demo profile runs without Docker, so the live profile's `webhook-tester` is not available. It is free of Cypress imports and sits outside `tests/support/e2e/` so the unit suite can test it.

## Key elements
- `sinkUrlForPort(port)` returns `https://127.0.0.1:<port>`, the value for the backend's `NODE_WEBHOOK_DEMO_SINK_URL`. It uses the literal IP, not `localhost`, because the SSRF guard's DNS lookup skips `/etc/hosts`.
- `DEMO_WEBHOOK_SECRET` is re-exported from `./webhook-demo-secret`.
- `SinkRequest` is one received request: `path`, lower-cased `headers`, raw `body`, and `signatureValid`.
- `WebhookSink` is the running handle: `port`, `requests()` (a copy, oldest first), `clear()` and `close()`.
- `verifiesStandardWebhook(headers, body, secret)` checks a Standard Webhooks signature:
  - It computes HMAC-SHA256 over `<id>.<timestamp>.<body>`, keyed with the base64-decoded part of the `whsec_` secret.
  - The signature header may hold several space-separated `v1,<base64>` entries, and any one match passes.
  - It compares with `timingSafeEqual`, after a length check.
  - It returns false if any of the three headers is missing.
- `startWebhookSink(port)` starts an HTTPS server on `127.0.0.1` with the test leaf cert and key from `WEBHOOK_SINK_TLS`:
  - It records every request along with its signature check against `DEMO_WEBHOOK_SECRET`.
  - It replies `200 {}`, or `503` when the URL contains `dead`.
  - Port 0 lets the OS pick the port.
  - It rejects if the listen fails, for example when the port is already taken.

## Relationships
- `webhook-demo-secret.ts` supplies `DEMO_WEBHOOK_SECRET`, used to verify signatures and re-exported here.
- `webhook-tls.ts` supplies `WEBHOOK_SINK_TLS` (cert and key). The sink serves only the cert and key, since the demo backend's development doubles trust the CA.
- `cypress.config.ts` hosts the sink in the Cypress node process and wires it up for specs, as the header comment states.
- `tests/unit/scripts/e2e/webhook-sink.spec.ts` is the unit spec for this module.

## Notes
- No timestamp tolerance window is applied, because replaying an old delivery is what the admin UI offers.
- Any path containing the substring `dead` returns 503, so retry journeys can see failed deliveries.
- There is one sink per Cypress process, on a port its backend was told about.
- `clear()` only resets the in-memory request list.

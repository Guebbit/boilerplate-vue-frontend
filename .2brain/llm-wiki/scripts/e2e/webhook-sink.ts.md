---
source: scripts/e2e/webhook-sink.ts
source_sha256: dbfd4b834c90214228ae30c80e623cbc318ad391f6ac86acf30e35bd6ced7a8f
context_sha256: 283c58bc32665f475c36fccef526d714b29e4f6af8987715ccb88c23168b6713
generated_at: 2026-12-29T05:48:14.826973+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-sink.ts

## Purpose
An HTTPS webhook receiver hosted by the Cypress node process for the demo profile. The demo backend has no message broker, so webhooks are never delivered automatically. An admin can replay a delivery, though, and that POSTs synchronously to the seeded subscription's URL (`NODE_WEBHOOK_DEMO_SINK_URL`). This sink is the listener behind that URL. It records what arrives and checks each request's signature, so specs can assert on both. It exists because the demo profile runs without Docker, so the `webhook-tester` used by the live profile isn't available.

## Key elements
- `sinkUrlForPort(port)` returns `https://127.0.0.1:<port>`, the value for the backend's `NODE_WEBHOOK_DEMO_SINK_URL`. It uses the literal IP rather than `localhost`.
- `DEMO_WEBHOOK_SECRET` is re-exported from `./webhook-demo-secret`.
- `SinkRequest` describes one captured request: `path`, lower-cased `headers`, raw `body`, and `signatureValid`.
- `WebhookSink` is the handle for a running sink: `port`, `requests()`, `clear()` and `close()`.
- `verifiesStandardWebhook({id, timestamp, signature}, body, secret)` verifies a Standard Webhooks signature.
  - It computes HMAC-SHA256 over `id.timestamp.body`, keyed with the base64-decoded part of the `whsec_` secret.
  - It accepts any one of the space-separated `v1,<base64>` entries, compared with `timingSafeEqual`.
  - It returns false if any header is missing.
- `startWebhookSink(port)` starts an HTTPS server on `127.0.0.1`. Port 0 lets the OS pick one.
  - It uses the test leaf cert and key from `WEBHOOK_SINK_TLS`.
  - It records every request, then answers `200 {}`.
  - It answers `503` when the URL contains `dead`.
  - It rejects if the server emits an `error`, for example when the port is already taken.

## Relationships
- `webhook-demo-secret.ts` supplies `DEMO_WEBHOOK_SECRET`, the key used to compute `signatureValid`.
- `webhook-tls.ts` supplies `WEBHOOK_SINK_TLS`, the certificate and key the server serves. The demo backend's development doubles trust this certificate's CA.
- `cypress.config.ts` hosts the sink and exposes it to specs through `cy.task` wiring. The header comment says this file stays free of Cypress so it can be unit-tested.
- `tests/unit/scripts/e2e/webhook-sink.spec.ts` is the unit suite that pins this module.

## Notes
- The sink is one listener per Cypress process, on a port its backend was told about.
- Signature checks have no timestamp window, so replays of old deliveries still verify.
- The `dead` path convention simulates a downed receiver. The backend counts the 503 as a failed delivery, which the retry journeys need.
- `requests()` returns a copy of the list, in arrival order. `clear()` empties it.
- Repeated headers are joined with `, `.
- The sink binds to loopback only.
- The literal `127.0.0.1` is used because the SSRF guard's DNS lookup skips `/etc/hosts`.

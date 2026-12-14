---
source: scripts/e2e/webhook-sink.ts
source_sha256: 4df6477d9cf801c56c53641c93b36403b46b8c14df2a5feba5cbaf0d9c71b85a
context_sha256: 283c58bc32665f475c36fccef526d714b29e4f6af8987715ccb88c23168b6713
generated_at: 2026-12-14T07:51:05.391769+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-sink.ts

## Purpose

An HTTPS webhook receiver hosted inside the Cypress node process for the demo profile. The demo backend has no message broker, so nothing delivers webhooks on its own. However, an admin can replay a delivery, which POSTs synchronously to the subscription's URL. The seeded subscription points at the backend's `NODE_WEBHOOK_DEMO_SINK_URL`, and this sink is the listener behind that URL. Specs can read what arrived and check its signature. It is free of Cypress imports and lives outside `tests/support/e2e/` so the unit suite can test it directly.

## Key elements

- `sinkUrlForPort(port)`: returns `https://127.0.0.1:<port>`, the value for the backend's `NODE_WEBHOOK_DEMO_SINK_URL`.
- `DEMO_WEBHOOK_SECRET`: re-exported from `./webhook-demo-secret`, the seeded subscription's signing secret.
- `SinkRequest`: one captured request with `path`, lower-cased `headers`, raw `body`, and `signatureValid`.
- `WebhookSink`: the handle returned by `startWebhookSink`, with `port`, `requests()`, `clear()` and `close()`.
- `verifiesStandardWebhook({ id, timestamp, signature }, body, secret)`: verifies a Standard Webhooks signature.
  - It computes HMAC-SHA256 over `<id>.<timestamp>.<body>`, keyed by the base64-decoded part of the `whsec_` secret.
  - It accepts any one of several space-separated `v1,<base64>` entries, which covers rotation.
  - It compares with `timingSafeEqual` after a length check.
  - It returns false if any of the three headers is missing.
- `startWebhookSink(port)`: starts an HTTPS server on `127.0.0.1`. Port 0 lets the OS pick a port.
  - It serves the test leaf cert and key from `WEBHOOK_SINK_TLS`.
  - It records each request, along with whether its signature is valid against `DEMO_WEBHOOK_SECRET`.
  - It replies `200 {}`, except `503` when the URL contains `dead`, so retry journeys see a failed delivery.
  - It rejects if the listen fails, for example when the port is already taken.

## Relationships

- Imports `DEMO_WEBHOOK_SECRET` from `./webhook-demo-secret` and `WEBHOOK_SINK_TLS` from `./webhook-tls`. The demo backend's development doubles trust that TLS leaf.
- `cypress.config.ts` wires the sink into Cypress tasks, as stated in the file header.
- `tests/unit/scripts/e2e/webhook-sink.spec.ts` is the unit spec that covers it.
- The header describes the sink as the demo-profile counterpart of `webhook-tester`, which the live profile uses. It is a separate listener, not an importer of that file.
- The header ties it to the demo backend and its SSRF guard. `scripts/demo/run-backend.ts` and `scripts/e2e/run-shards.ts` are related through the dependency graph, but the file itself shows no direct interaction with them.

## Notes

- The URL uses the literal `127.0.0.1`, never `localhost`, because the SSRF guard's DNS lookup skips `/etc/hosts`. The server also binds to loopback only.
- There is no timestamp tolerance on signature verification, because replaying an old delivery is exactly what the admin UI offers.
- Only the sink's own cert and key are served. The CA is left for the backend to trust.
- There is one listener per Cypress process, on a port its backend was told about.
- `requests()` returns a copy, and `clear()` resets the stored list.

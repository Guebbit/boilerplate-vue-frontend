---
source: scripts/e2e/webhook-tester.ts
source_sha256: 6a745648ec66d15b7761f02a33ddb21b2c190053bcda9a4e9071ea4312c567bd
context_sha256: daf16e4d03d75dca717d640a076fb0a5b9da5fd23b330c39d77853a161535493
generated_at: 2026-12-14T09:39:06.906000+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-tester.ts

## Purpose
Reads what a `webhook-tester` session has captured, which is the live profile's webhook receiver. The demo profile hosts its own sink (`webhook-sink.ts`). The live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so a journey can read either receiver the same way. It does not depend on Cypress, so the unit suite can test it directly.

## Key elements
- `ReceivedWebhook` (type): a captured request from either profile's receiver. It is `SinkRequest` without `signatureValid`.
- `TesterRequest` (internal interface): the part of the tester's `GET /api/session/<id>/requests` response that this file reads. It has `headers`, `request_payload_base64`, `url` and `captured_at_unix_milli`.
- `getFromTester(url)` (internal): an HTTPS GET using `node:https` that trusts only the demo CA taken from `WEBHOOK_SINK_TLS`. It resolves to `{ status, body }`.
- `sessionRequestsUrl(subscriptionUrl)` (internal): takes the origin and the last non-empty path segment (the session id) from the subscription URL. It returns the API URL `<origin>/api/session/<id>/requests` and the original `pathname` as `path`.
- `readWebhookTester(subscriptionUrl)` (exported): returns the captured requests as `ReceivedWebhook[]`, oldest first. Each entry has:
  - `path`, the subscription URL's pathname;
  - `headers`, with lower-cased names;
  - `body`, the base64 payload decoded as UTF-8.

## Relationships
- `webhook-sink.ts`: supplies the `SinkRequest` type that `ReceivedWebhook` is derived from.
- `webhook-tls.ts`: supplies `WEBHOOK_SINK_TLS`, whose demo CA is used to verify the TLS proxy.
- `cypress.config.ts`: according to the file header, the Cypress task wiring that exposes this reader is there.
- `tests/unit/scripts/e2e/webhook-tester.spec.ts`: the unit spec that tests this file.
- `tests/support/e2e/harness.ts`, `tests/support/e2e/integrator.ts`, `scripts/lighthouse/evaluate.ts`: listed as graph neighbors. This file shows no direct interaction with them.

## Notes
- It uses `node:https` instead of `fetch` because Cypress's Node process has no trusted extra CA, and `fetch` does not accept a per-call `ca`.
- A 404 returns `[]`. The tester creates a session only when the first webhook arrives (`AUTO_CREATE_SESSIONS`), so a 404 means nothing has been captured yet.
- Any status other than 200 or 404 throws `webhook-tester answered <status> for <url>`. Connection errors reject the promise.
- Results are sorted by `captured_at_unix_milli`, so the order does not depend on the tester's response order.
- Header names are lower-cased because the tester title-cases them, and the sink lower-cases them.
- The `url` field of `TesterRequest` is declared but not used.

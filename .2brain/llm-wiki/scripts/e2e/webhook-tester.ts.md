---
source: scripts/e2e/webhook-tester.ts
source_sha256: 6a745648ec66d15b7761f02a33ddb21b2c190053bcda9a4e9071ea4312c567bd
context_sha256: 35ec0896eb4e371becc99a4b5996309b52de74460f5f65bd70277ace0d030e75
generated_at: 2026-12-14T07:51:19.067307+00:00
model: claude-code:claude-sonnet-5-5
---

# scripts/e2e/webhook-tester.ts

## Purpose
Reads what a `webhook-tester` session has captured for the live e2e profile. The demo profile hosts its own sink (`scripts/e2e/webhook-sink.ts`), while the live profile runs the real `tarampampam/webhook-tester` container behind a TLS proxy. This file converts the tester's HTTP API output into the same shape the sink returns, so journeys can read either receiver the same way. It has no Cypress dependency and sits outside `tests/support/e2e/` so the unit suite can test it.

## Key elements
- `ReceivedWebhook` (type): a captured request from either profile's receiver. It is `SinkRequest` without `signatureValid`.
- `TesterRequest` (internal interface): the part of the tester's `GET /api/session/<id>/requests` response that this file reads (`headers`, `request_payload_base64`, `url`, `captured_at_unix_milli`).
- `getFromTester(url)` (internal): an HTTPS GET using `node:https` that trusts only the demo test CA from `WEBHOOK_SINK_TLS`. It resolves to `{ status, body }`.
- `sessionRequestsUrl(subscriptionUrl)` (internal): takes the subscription URL's origin and the last non-empty path segment as the session id. It returns the API URL (`<origin>/api/session/<id>/requests`) and the original `pathname` as `path`.
- `readWebhookTester(subscriptionUrl)` (exported): returns every captured request as `ReceivedWebhook[]`, oldest first.
  - A 404 returns `[]`.
  - Any status other than 200 or 404 throws an `Error`.
  - Header names are lower-cased.
  - Bodies are base64-decoded to UTF-8.

## Relationships
- `scripts/e2e/webhook-sink.ts`: supplies the `SinkRequest` type that `ReceivedWebhook` derives from. The output deliberately matches the sink's shape.
- `scripts/e2e/webhook-tls.ts`: supplies `WEBHOOK_SINK_TLS`, whose `ca` (the demo test CA) is used to verify the proxy's certificate.
- `cypress.config.ts`: the header comment says the Cypress task wiring lives there.
- `tests/unit/scripts/e2e/webhook-tester.spec.ts`: the unit suite that tests this file.
- `tests/support/e2e/harness.ts` and `scripts/lighthouse/evaluate.ts` are graph neighbors, but nothing in this file shows how they interact with it.

## Notes
- It uses `node:https` instead of `fetch` because Cypress's Node process has no extra trusted CA and `fetch` can't take a per-call `ca`. Passing `ca` replaces the default roots.
- A 404 means "nothing yet". The tester creates a session only when the first webhook arrives (`AUTO_CREATE_SESSIONS`), so callers polling for a webhook see an empty list until then.
- Results are sorted by `captured_at_unix_milli` regardless of the tester's response order.
- The `path` on each result is the subscription URL's pathname, not the tester's per-request `url` field. That field is declared but not used.
- The header comment points to a live e2e build doc (step 1) for the tester setup.

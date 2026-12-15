---
source: tests/support/e2e/integrator.ts
source_sha256: 5791f7287159fbdb16c7f9d372eedbf3b303872e94588ad125f4901dc950514a
context_sha256: a72fb72bccabee4ff75e4657899aae0171739145217700e654828c73fd6dfa81
generated_at: 2026-12-14T11:57:47.831123+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/integrator.ts

## Purpose
Shared Cypress step helpers for the "integrator" journeys (IN1–IN8b). They cover the webhooks module's own vocabulary: finding the seeded demo webhook receiver, publishing a note to trigger an event, and reading the delivery log, subscription state and captured receiver requests back as data. They are plain functions over `cy`, like `steps.ts`, but kept in a separate file.

## Key elements
- **Types**
  - `SubscriptionRow` and `DeliveryRow` are structural views of the API's `WebhookSubscription` and `WebhookDelivery`, because `contracts/` is not in this project.
  - `SubscriptionState` adds `consecutiveFailures` and `disabledAt`.
- **Receiver and endpoints**
  - `seededSubscription()` lists admin subscriptions and finds the one described `Demo sink (webhook-tester)`. It asserts there is exactly one.
  - `sinkEndpoint(path)` builds a URL on the seeded receiver's origin, the one origin the SSRF guard exempts.
  - `setEnabledOnTheDetailPage(id, url, enabled)` toggles a subscription through the UI. Disabling confirms a dialog first. It waits for the "Subscription enabled" or "Subscription paused" notice.
- **Publishing**
  - `publishNote(title?)` creates a note via `cy.createNote`, publishes it as admin and yields the note id. Default titles are unique per call.
  - `publishNotes(subscriptionId, count)` publishes `count` notes and waits until that many new delivery rows appear. It yields the new row ids.
- **Delivery log**
  - `deliveriesOf(subscriptionId)` returns the delivery rows, newest first, up to 100.
  - `newDelivery(subscriptionId, subjectId)` polls with `eventually` until a row with that `subjectId` exists.
  - `deliveryNow(subscriptionId, deliveryId)` re-reads a single row.
- **Receiver side**
  - `receivedAtLeast(receiverUrl, count)` waits until the receiver has captured at least `count` webhooks.
  - `eventOf(received)` parses a captured body into `{ type, data }`.
  - `latestOf(received)` returns the newest captured webhook and throws if there are none.
  - `expectVerifiesUnder(received, secrets)` asserts, per secret, whether the signature verifies.
- **Subscription state and time**
  - `stateOf(subscriptionId)` finds the subscription in the admin list. There is no read-by-id.
  - `datetimeLocalIn(ms)` formats a future time as `YYYY-MM-DDTHH:mm` in the browser's local time, for `datetime-local` inputs.
  - `LADDER_MS` holds the retry waits (5 s, 5 min, 30 min, 2 h, 10 h).
  - `THREE_DAYS_MS` is the minimum age of a failure streak before auto-disable counts.
- **Retry ladder**
  - `walkTheLadder()` runs the `sweep-webhook-retries` job and advances the clock past each wait.
  - `expectExhausted(...)` asserts that rows ended on the last rung. Its body is cut off in the source I was given, so I can't describe it further.

## Relationships
- Imports `eventually` from `./steps`, and `signatureVerifies`, `webhooksReceived` and `ReceivedWebhook` from `./harness`.
- Used by the webhook specs listed as graph neighbors: the module's `a11y`, `actions` and `webhooks` Cypress specs, and the journey specs AT5, IN1–IN4, IN6–IN8, OP14 and OP32.
- `scripts/e2e/webhook-tester.ts` is a neighbor. The `webhook-tester` it runs is the receiver that `seededSubscription` looks for on live. Cypress hosts a sink on demo.

## Notes
- It deliberately never imports `scenario.ts`, because a second copy of that file in a spec goes stale (see `cy.accountOf`).
- `seededSubscription` fails if the backend's `NODE_WEBHOOK_DEMO_SINK_URL` is not set. The expected description comes from the paired backend's seed for webhook scenarios.
- Keep paths passed to `sinkEndpoint` free of the word `dead`, because the sink answers those with a 503.
- Deliveries are written through the outbox/event, not in the publishing request. Specs must wait for the row, and `newDelivery` matches on `subjectId` so another spec's event or a retry is never mistaken for it.
- `publishNote` and `publishNotes` fire `cy` commands without awaiting them, relying on Cypress's command queue.
- Several helpers rely on custom `cy` commands (`apiAs`, `createNote`, `runJob`, `travel`) that this file does not define.

---
source: tests/support/e2e/integrator.ts
source_sha256: 5791f7287159fbdb16c7f9d372eedbf3b303872e94588ad125f4901dc950514a
context_sha256: 8eabbd17c32b0a7838f2bff8b11233f29f0cb0c8b131cf134743d98ce998b051
generated_at: 2026-12-24T23:47:37.433404+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/integrator.ts

## Purpose
Shared Cypress step helpers for the integrator journeys (IN1–IN8b). They cover the recurring webhook work: finding the seeded webhook receiver, publishing a note to generate an event, and reading the delivery log and the receiver's captured requests back as data. The helpers are plain functions over `cy`, like `steps.ts`, but they use the webhooks module's own vocabulary and so live apart from it.

## Key elements
- **Types**
  - `SubscriptionRow` and `DeliveryRow` are structural shapes of the admin API's subscription and delivery records. They exist because `contracts/` is not in this project.
  - `SubscriptionState` is the subset of fields the specs read, including `consecutiveFailures` and `disabledAt`.
- **Receiver and subscription helpers**
  - `seededSubscription()` finds the seeded demo receiver by its description, `Demo sink (webhook-tester)`, through `GET /webhooks/subscriptions` as admin. It asserts that exactly one exists.
  - `sinkEndpoint(path)` builds a URL on the seeded receiver's origin. That is the one origin the SSRF guard exempts. Paths must not contain `dead`, which the sink answers with a 503.
  - `setEnabledOnTheDetailPage(id, url, enabled)` toggles a subscription through the UI and waits for the notice. Disabling asks for confirmation first.
  - `stateOf(id)` reads a subscription's state from the list endpoint, since there is no read by id.
- **Publishing**
  - `publishNote(title?)` creates a note and publishes it as admin, then yields the note id. Titles are made unique with a counter.
  - `publishNotes(subscriptionId, count)` publishes `count` notes, waits for the new delivery rows, and yields their ids.
- **Delivery log**
  - `deliveriesOf(id)` lists a subscription's delivery rows, newest first, up to `pageSize=100`.
  - `newDelivery(subscriptionId, subjectId)` polls with `eventually` for the row whose `subjectId` matches.
  - `deliveryNow(subscriptionId, deliveryId)` re-reads one row.
- **Receiver side**
  - `receivedAtLeast(receiverUrl, count)` waits until the receiver has captured at least `count` webhooks.
  - `eventOf(received)` parses a captured body into `{ type, data }`.
  - `latestOf(received)` returns the newest captured webhook and throws if there are none.
  - `expectVerifiesUnder(received, secrets)` asserts whether each secret verifies the captured signature.
- **Time and retry ladder**
  - `datetimeLocalIn(ms)` formats a future time for a `datetime-local` input, in browser-local digits.
  - `LADDER_MS` holds the retry waits: 5 s, 5 min, 30 min, 2 h and 10 h.
  - `THREE_DAYS_MS` is the minimum age of a failure streak before auto-disable counts.
  - `walkTheLadder()` runs the `sweep-webhook-retries` job and advances the clock past each wait until the rows are exhausted.
  - `expectExhausted(...)` asserts that rows ended on the last rung. The file is cut off here, so its details are not shown.

## Relationships
- It imports `eventually` from `./steps` and `signatureVerifies`, `webhooksReceived` and the `ReceivedWebhook` type from `./harness`.
- The listed journey specs consume it: the `in1`–`in8` journeys, `at5-webhooks-filters`, `op14-audit-trail-follows-the-action` and `op32-people-and-keys-ask-a-fresh-session`. So do the webhooks module's `webhooks.cy.ts`, `actions.cy.ts` and `a11y.cy.ts`.
- `tests/support/e2e/fixtures.ts` and `scripts/e2e/webhook-tester.ts` are neighbors in the graph. `webhook-tester.ts` is the live receiver that `seededSubscription` describes, and the Cypress-hosted sink stands in for it on demo.

## Notes
- The seeded receiver depends on the paired backend's seed. If the lookup fails, check that `NODE_WEBHOOK_DEMO_SINK_URL` is set on the backend.
- Deliveries are written through the outbox, not inside the publish request. Specs must wait for the row, which is why `newDelivery` uses `eventually`.
- Matching deliveries by `subjectId` keeps another spec's events, or retries, from being mistaken for the one under test.
- `LADDER_MS` and `THREE_DAYS_MS` mirror backend values (the backend's backoff and `WEBHOOK_MIN_FAILING_MS`). They must be kept in sync by hand.
- `deliveriesOf` and `stateOf` only see the first 100 rows because of `pageSize=100`.

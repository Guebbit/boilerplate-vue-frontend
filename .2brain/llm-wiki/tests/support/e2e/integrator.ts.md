---
source: tests/support/e2e/integrator.ts
source_sha256: 528be4e702d27e3c028fdafa6596cf041dec8eb84e54d5f4ec545018baba64d7
context_sha256: 11d2efa905b97c2289faab03e385656516a0f55597297f3f07c387a16196485c
generated_at: 2026-12-29T06:17:13.098249+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/support/e2e/integrator.ts

## Purpose
Shared Cypress step helpers for the integrator journeys (IN1–IN8b). They find the seeded webhook receiver, publish a note to trigger an event, and read the delivery log and the receiver's captured requests back as data. They are plain functions over `cy`, like `steps.ts`, but they use the webhooks module's own vocabulary, so they live in a separate file.

## Key elements
- **Types**: `SubscriptionRow` and `DeliveryRow` are structural shapes of the API rows the journeys read. `SubscriptionState` adds `consecutiveFailures` and `disabledAt`.
- **`seededSubscription()`**: lists subscriptions as admin and returns the one whose description is `'Demo sink (webhook-tester)'`. It asserts there is exactly one, and its failure message hints at `NODE_WEBHOOK_DEMO_SINK_URL`.
- **`sinkEndpoint(path)`**: builds a URL on the seeded receiver's origin. That origin is the only one the SSRF guard exempts. The path must not contain `dead`, because the sink answers those with a 503.
- **`setEnabledOnTheDetailPage(id, url, enabled)`**: visits the subscription detail page and clicks the enable or disable control. Disabling goes through a confirm dialog. It then waits for the matching notice.
- **`publishNote(title?)`**: creates a note and publishes it as admin, then yields the note id. The default title is made unique by a module-level counter.
- **`deliveriesOf(id)`**: reads one subscription's delivery rows, newest first, with `pageSize=100`.
- **`newDelivery(id, subjectId)`**: polls with `eventually` until a row with that `subjectId` appears, then yields it.
- **`deliveryNow(id, deliveryId)`**: re-reads a single delivery row. It throws if the row is not in the log.
- **`receivedAtLeast(receiverUrl, count)`**: polls `webhooksReceived` until at least `count` webhooks have arrived.
- **`eventOf(received)`**: parses a captured body into `{ type, data }`.
- **`expectVerifiesUnder(received, secrets)`**: asserts, per secret, whether the signature verifies, using `signatureVerifies`.
- **`latestOf(received)`**: returns the last captured webhook. It throws if there are none.
- **`datetimeLocalIn(ms)`**: formats a future time as `YYYY-MM-DDTHH:mm` in local wall-clock digits, for `datetime-local` inputs.
- **`LADDER_MS`, `THREE_DAYS_MS`**: constants for the retry backoff waits and for the minimum failure-streak age before auto-disable (`WEBHOOK_MIN_FAILING_MS`).
- **`stateOf(id)`**: reads a subscription's state from the list endpoint.
- **`publishNotes(id, count)`**: publishes `count` notes and waits until that many new delivery rows exist. It yields their ids.
- **`walkTheLadder()`**: runs the `sweep-webhook-retries` job, then loops over `LADDER_MS`, using `cy.travel` to advance the clock by each wait plus 1000 ms. The rest of the function is not shown here.

## Relationships
- Imports `eventually` from `./steps` and `signatureVerifies`, `webhooksReceived` and `ReceivedWebhook` from `./harness`.
- Relies on custom Cypress commands defined elsewhere: `cy.apiAs`, `cy.createNote`, `cy.runJob` and `cy.travel`.
- The neighbor specs are the consumers: the webhooks module specs (`webhooks.cy.ts`, `actions.cy.ts`, `a11y.cy.ts`) and the journey specs under `tests/e2e/specs/journeys/` (IN1–IN8, AT5, AC27, OP14). They use these helpers to set up and check webhook scenarios.
- `scripts/e2e/webhook-tester.ts` is a neighbor. The seeded receiver is `webhook-tester` on live and a Cypress-hosted sink on demo, so the receiver description constant ties the two together.

## Notes
- It must not import `scenario.ts`. A second copy of it in a spec file goes stale (see `cy.accountOf`).
- The deliveries come from an outbox/event, not from the publish request. Specs must wait for the row with `newDelivery` rather than assume it exists. Matching on `subjectId` keeps other specs' events and retries from being mistaken for the one being waited on.
- `deliveriesOf` and `stateOf` are limited to one page of 100 rows.
- Several constants mirror backend values (the seed description, `backoff.ts`, `WEBHOOK_MIN_FAILING_MS`). They must be kept in sync by hand.

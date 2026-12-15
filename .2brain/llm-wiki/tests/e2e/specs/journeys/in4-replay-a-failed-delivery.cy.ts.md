---
source: tests/e2e/specs/journeys/in4-replay-a-failed-delivery.cy.ts
source_sha256: ffe2a1a4c3d191a05a7e02f4550c42f0bb8cc4d834feca996ab0f3ed3f2a5d11
context_sha256: eb4193125ecc8f7a9eddc7b6908dfe483594759a4a89290306d7f50ab6a2fc13
generated_at: 2026-12-14T11:50:52.435498+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in4-replay-a-failed-delivery.cy.ts

## Purpose
Cypress journey test "IN4 · Replay a failed delivery". It covers two ways a webhook delivery fails and what an admin can do about each from the delivery log. The first is a dead endpoint, where each Replay counts as one more attempt and the row explains the failure. The second is an endpoint the shop switched off, where the log offers no Replay, the server refuses one with 409, and once the subscription is switched back on, the same Replay delivers to the receiver. The file declares `requires-module: account, notes, webhooks`.

## Key elements
- `DEAD_PATH` (`/in4-dead`): a path on the receiver's own origin. The SSRF guard exempts that origin, and both sinks (demo and live) answer a path containing `dead` with 503.
- `DOWN`: regex `/ECONNREFUSED|Endpoint answered 5\d\d/`. It matches what a delivery to the dead endpoint reports, either a refused connection or the receiver's 5xx.
- `replayButtonOf(deliveryId)`: finds the `webhook-delivery-replay` button whose aria-label contains the delivery id.
- `replayInTheLog(deliveryId)`: intercepts `POST **/webhooks/deliveries/*/replay`, clicks Replay, and asserts the response is 200.
- `openTheLogOf(subscriptionId)`: visits `/en/webhooks/deliveries?subscriptionId=…` and waits for `#webhook-deliveries-page`.
- The single `it` runs two phases:
  1. **Dead endpoint:**
     - An admin creates a subscription to the dead URL for `note.published`, publishes a note, and gets a delivery.
     - In the live profile the test waits for the broker's first failed try. In demo it presses Replay for the first try.
     - It checks `error` matches `DOWN` and `status` is `pending`. After a reload it checks the row shows `data-status="pending"` and the error text.
     - A further Replay must raise `attempt` by exactly 1.
  2. **Switched-off seeded subscription:**
     - It publishes a note, and in live waits for the delivery to succeed first.
     - It disables the subscription on its detail page and checks the row has no Replay button.
     - A direct API Replay must be refused with 409 `WEBHOOK_SUBSCRIPTION_DISABLED`.
     - It re-enables the subscription, presses Replay, and waits for the receiver to get one more request for that note. The row must show `succeeded` and no "Subscription is disabled" text.

## Relationships
- `harness.ts`: provides `loginDevice('admin')`, used for the raw API call that expects the 409, and `webhooksReceived(url)`, used to list requests the receiver got.
- `integrator.ts`: provides the domain helpers `seededSubscription`, `sinkEndpoint`, `publishNote`, `newDelivery`, `deliveryNow`, `eventOf` and `setEnabledOnTheDetailPage`.
- `steps.ts`: provides `eventually` (polling until a condition holds) and `refusedWith` (asserts an API call is refused with a given status and code).

## Notes
- The test branches on the `liveProfile` env flag. In live, the broker has already tried the delivery and may hold a lease, so the test waits instead of replaying. The code comment says a Replay at that point could meet the lease and get a 409.
- Replay is synchronous and re-sends against the subscription as it stands now, so no broker is needed in demo.
- In a single-process demo run no receiver listens on the dead path, so the error is `ECONNREFUSED`. A live receiver gives a 5xx instead.
- The disabled-endpoint case uses the backend's seeded `https://` subscription, so the enable switch is flipped in that subscription's own edit form.
- `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again.

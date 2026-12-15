---
source: tests/e2e/specs/journeys/in3-a-note-fires-a-signed-webhook.cy.ts
source_sha256: cae415321ccfe2aa6ab10549e44a6d36f439d59217e6b1c4ed88b355a29eaabf
context_sha256: 09131c4f1844085e5a58e0edbee06fd4995cdd4dcff3f7ba63cea72955c3bfdc
generated_at: 2026-12-14T11:50:35.143717+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in3-a-note-fires-a-signed-webhook.cy.ts

## Purpose
Cypress end-to-end journey "IN3": an admin publishes a note, and the shop's webhook receiver gets a `note.published` payload signed with the subscription's secret. The journey then rotates the secret and checks that deliveries verify under both the old and new secrets during the overlap. After the old secret is removed, they verify only under the new one. It also checks that the delivery log row opens the note. The file needs the `account`, `notes` and `webhooks` modules (`// requires-module`).

## Key elements
- `rowOf(deliveryId)`: finds the delivery-log row whose Replay button's `aria-label` contains the delivery ID, by going up to `[data-test=webhook-delivery-row]`.
- A single `describe` with a `beforeEach` that visits `/en`, calls `cy.restore()`, then visits `/en` again.
- One `it` that runs these steps in order:
  1. Publish a note, titled `IN3 note <timestamp>`, against the seeded subscription.
  2. Find the `note.published` delivery and show it in the admin's delivery log at `/en/webhooks/deliveries?subscriptionId=…`.
  3. Profile branch, read with `cy.env(['liveProfile'])`:
     - **Live:** the broker delivers immediately, so the journey polls until the row's status is `succeeded`.
     - **Demo:** the row first shows `data-status="pending"`. `cy.runJob('sweep-webhook-retries')` and a reload then move it to `succeeded`.
  4. Click the row's subject and assert `#note-target` contains the title. Then go back and check `#webhook-deliveries-page`.
  5. Check that the receiver captured exactly one delivery for this note. Its type is `note.published`, its `webhook-id` header equals `delivery.eventId`, and the signature verifies under `DEMO_WEBHOOK_SECRET`.
  6. Rotate the secret with `POST /webhooks/subscriptions/{id}/secrets`. The returned `newSecret` must match `/^whsec_/`. Replay the delivery and expect a second capture that verifies under both secrets.
  7. `DELETE` the old secret (`subscription.secretIds[0]`) and replay again. The third capture must fail under the old secret and verify under the new one.
- `aboutThisNote`: a local helper that filters the receiver's captured requests to those whose `eventOf(request).data.noteId` matches this note.

## Relationships
- `scripts/e2e/webhook-demo-secret.ts`: supplies `DEMO_WEBHOOK_SECRET`, the seeded subscription's fixed secret, which is the first one the signature is checked under.
- `tests/support/e2e/harness.ts`: `forgetWebhooks()` clears captured webhooks before the run, and `webhooksReceived(url)` reads what the receiver captured.
- `tests/support/e2e/integrator.ts`: provides the domain helpers `seededSubscription`, `publishNote`, `newDelivery`, `deliveriesOf`, `eventOf`, `latestOf` and `expectVerifiesUnder`.
- `tests/support/e2e/steps.ts`: `eventually` polls until a condition holds.

## Notes
- Live profile: a real `webhook-tester` receives deliveries immediately. Demo profile: no broker is present, and Cypress hosts the listener.
- A replay signs with the secret ring as it stands now. That is why the rotation steps need no second note.
- The captures are filtered by `noteId` because a live tester may also hold requests from older sessions.
- The receiver is the backend's own seeded `https://` subscription. The shop's own trigger, an order, is covered separately in IN3b.
- The file also relies on custom Cypress commands (`cy.step`, `cy.restore`, `cy.loginAs`, `cy.apiAs`, `cy.runJob`). It doesn't define them.

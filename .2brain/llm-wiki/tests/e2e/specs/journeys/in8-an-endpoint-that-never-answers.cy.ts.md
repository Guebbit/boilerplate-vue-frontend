---
source: tests/e2e/specs/journeys/in8-an-endpoint-that-never-answers.cy.ts
source_sha256: f4286a1ac26abb72876470eb396fad50d879cbf2d76b0dbe12dd43e817d0a7ff
context_sha256: eb4193125ecc8f7a9eddc7b6908dfe483594759a4a89290306d7f50ab6a2fc13
generated_at: 2026-12-14T11:51:44.049634+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in8-an-endpoint-that-never-answers.cy.ts

## Purpose
Cypress journey test "IN8" for the webhooks module. A manager subscribes a dead address to `note.published`. Deliveries climb the retry ladder (5 s, 5 min, 30 min, 2 h, 10 h) and end `exhausted`. The subscription auto-disables only after five consecutive failed chains, with the first at least three days old. The test then covers the UI and audit evidence, the "no new rows while disabled" rule, and recovery by repointing, re-enabling and replaying a delivery. It is demo-only: it moves the backend clock and triggers the retry sweep.

## Key elements
- **Header `// requires-module: account, notes, webhooks`**: declares the modules this spec needs.
- **Single `it` in `describe('IN8 · …')`**: a linear journey built from `cy.step(...)` blocks.
  1. `forgetWebhooks()`, then create a subscription through `POST /webhooks/subscriptions` as `manager`. Its URL comes from `sinkEndpoint('/in8-dead')`, a path containing `dead`, which the sink answers with 503.
  2. Publish 2 notes, run `walkTheLadder()`, and assert `expectExhausted`. State then shows `consecutiveFailures === 2`, `enabled === true` and no `disabledAt`.
  3. `cy.travel(THREE_DAYS_MS)`, publish 3 more notes and walk the ladder again. State then shows `enabled === false`, a string `disabledAt` and at least 5 failures.
  4. As `manager`, the detail page shows "Auto-disabled" and "Auto-disabled at".
  5. As `admin`, `GET /audit?action=system.webhook_subscription.auto_disabled&target=<id>` returns at least one row.
  6. `publishNote()` writes no new rows for the disabled subscription. The seeded healthy subscription (`seededSubscription()`) does get a new row, which proves the event was delivered.
  7. The edit form swaps the URL to `sinkEndpoint('/in8-alive')`, and `setEnabledOnTheDetailPage(..., true)` re-enables it. State then shows `enabled`, `consecutiveFailures === 0` and no `disabledAt`.
  8. Admin replays the first exhausted delivery (`POST /webhooks/deliveries/:id/replay`). `deliveryNow` must report `succeeded`, and `receivedAtLeast(aliveUrl, 1)` must hold.
- **`beforeEach`**: visits `/en`, calls `cy.restore()`, then visits `/en` again.

## Relationships
- `tests/support/e2e/harness.ts`: provides `forgetWebhooks`, which clears receiver state at the start.
- `tests/support/e2e/integrator.ts`: provides the domain helpers `THREE_DAYS_MS`, `deliveriesOf`, `deliveryNow`, `expectExhausted`, `publishNote(s)`, `receivedAtLeast`, `seededSubscription`, `setEnabledOnTheDetailPage`, `sinkEndpoint`, `stateOf`, `walkTheLadder` and the `SubscriptionState` type.
- `tests/support/e2e/steps.ts`: provides `eventually`, which polls until the seeded subscription gets its new row.

## Notes
- The test skips itself unless running against the demo backend (`cy.skipUnlessDemo()`), since it needs clock travel and the job lever.
- The "dead" address is a path on the receiver's own origin, so the sink returns 503 rather than a refused connection.
- Values such as `subscriptionId` and `firstRows` are filled in asynchronously, so later steps read them inside `cy.then(...)`.
- The re-enable step is separate from the URL edit because enabling is its own action on the detail page.

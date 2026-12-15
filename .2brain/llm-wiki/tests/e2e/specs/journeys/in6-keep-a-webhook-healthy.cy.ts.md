---
source: tests/e2e/specs/journeys/in6-keep-a-webhook-healthy.cy.ts
source_sha256: f76d2592cb29097c8a2a71cb09d759f659d763c51f84a56aca89d44a49f737b3
context_sha256: f89226a99f37e8670a72c5a7fdb440d633ef928eadfbd469fefbd1421ad031df
generated_at: 2026-12-14T11:51:09.207021+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in6-keep-a-webhook-healthy.cy.ts

## Purpose
Cypress end-to-end journey "IN6", covering how a manager keeps a webhook subscription healthy from the UI. It runs one long scenario: address validation, one-time secrets, secret rotation and removal, pausing and resuming, delivery logging, and deletion. The file is tagged `requires-module: account, notes, webhooks`. It runs as the manager on purpose, since webhooks are not an admin-only area.

## Key elements
- `endpoint` — module-level string holding a unique per-run URL. `beforeEach` fills it from `sinkEndpoint('/in6-<timestamp>')`. It is a path on the seeded receiver's origin, the one address the SSRF guard exempts.
- `REFUSED_ADDRESS` — the text (`cannot be a webhook target`) the form shows when the SSRF guard refuses an address.
- `submitTheCreateForm(address)` — clears and types the URL field, then submits the form.
- `readAndDismissTheSecret()` — reads the text of `secret-reveal-value` and asserts it starts with `whsec_`. It then ticks the "saved" checkbox, clicks continue, and yields the secret.
- `beforeEach` — visits `/en`, restores state, visits again, then builds the endpoint.
- The single `it` runs these steps in order:
  1. Create form: `http://example.com/in6` is refused with "must use https", and `https://10.0.0.1/in6` with the SSRF message. No secret reveal appears.
  2. A safe address is accepted and its secret is shown once. It is not left in the page body afterwards.
  3. Rotation shows a different second secret, and the ring then holds two rows. The old one shows when it stops signing, and the newest is marked "Current".
  4. Removing the old secret leaves one row, and the last secret has no remove button.
  5. The admin sees the subscription through a `GET /webhooks/subscriptions` API call made as admin.
  6. The manager pauses it with `setEnabledOnTheDetailPage`. The list filter finds it under "Paused" and not under "Enabled".
  7. A note is published while it is off. The seeded subscription gets a new delivery, and the paused one has none.
  8. The manager re-enables it and publishes again. It gets exactly one delivery row, which the delivery log shows, filtered by subscription.
  9. The log's status filter is checked against the status the row actually shows.
  10. The manager deletes the subscription from its detail page and it disappears from the list.

## Relationships
- `tests/support/e2e/integrator.ts` supplies the domain helpers: `sinkEndpoint`, `seededSubscription`, `deliveriesOf`, `publishNote`, and `setEnabledOnTheDetailPage`.
- `tests/support/e2e/steps.ts` supplies `eventually`, which polls a delivery query until a predicate holds.

## Notes
- Whether the receiver accepts the delivery depends on the profile. The status-filter check therefore reads the row's `data-status` and capitalizes it. It filters by that status, expects one row, then filters by the opposite status (`Exhausted` if the row is `succeeded`, otherwise `Succeeded`) and expects none.
- The "silent while off" check does not wait on the paused subscription. It waits until the seeded subscription gains a delivery, then asserts the paused one has zero.
- The page uses the `/en` locale prefix throughout.
- The file also calls custom Cypress commands (`cy.step`, `cy.restore`, `cy.loginAs`, `cy.pickOption`, `cy.apiAs`) that are not defined in this file.

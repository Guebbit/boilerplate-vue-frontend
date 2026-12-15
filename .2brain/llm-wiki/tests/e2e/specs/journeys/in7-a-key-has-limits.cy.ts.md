---
source: tests/e2e/specs/journeys/in7-a-key-has-limits.cy.ts
source_sha256: ce88ad93ab537b08476c8dc8c8c0590119b583ddba92ba3db260898ed7c84af7
context_sha256: e6de6024e764a5fad89baba7a34ddbf29a742eda30b49e01fc01e15e99fae2fa
generated_at: 2026-12-14T11:51:27.449963+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in7-a-key-has-limits.cy.ts

## Purpose
Cypress end-to-end journey "IN7 · A key has limits". It checks that an API key is bounded in four ways. The admin can't mint a key with a permission the admin lacks. A key with one write can make that write but can't read it back. A key can't reach session-only routes. A key stops working after it expires. It declares `requires-module: account, api-keys, observability, webhooks`.

## Key elements
- **Single `it` test** is a linear story that uses `cy.step` markers:
  1. As admin, try to mint a key with `read:ObservabilitySnapshot` (`NOT_THE_ADMINS`). The form shows the permission still on the page and no `secret-reveal` appears.
  2. Mint a key with `create:WebhookSubscription` (`GIVEN`) and `read:User` (`READS_THE_EVENT`), expiring in one hour. Read the secret from `secret-reveal-value`, confirm it was saved, and continue.
  3. With the key, `POST /webhooks/subscriptions` returns 201.
  4. `GET /webhooks/subscriptions` returns 403. `GET /account` and `POST /api-keys` return 401.
  5. The admin sees the created subscription in the webhooks list.
  6. The revoke dialog's link opens in a new tab (`target=_blank`). Cancelling it leaves the key in place.
  7. `/en/audit?audit-credential=<first 11 chars of secret>` shows an `admin.webhook_subscription.created` row whose `audit-credential` is that `sk_`+prefix name.
  8. The key list shows `data-used="yes"` and `data-status="active"`.
  9. Demo only: `cy.travel(2h)` makes the same POST return 401. Then `cy.clock` moves the browser's `Date`, the admin signs in again, and the status becomes `expired`.
- **Constants**: `HOUR_MS`, `NOT_THE_ADMINS`, `GIVEN`, `READS_THE_EVENT`, and `KEY_NAME` (`in7-writer-<Date.now()>`).
- **`subscribed`** is a module-level URL. It is built from the origin of the seeded subscription's URL plus a unique `/in7-<timestamp>` path.
- **`beforeEach`** visits `/en`, calls `cy.restore()`, then visits `/en` again.

## Relationships
- `tests/support/e2e/harness.ts` provides `requestWithKey(secret, method, path, body?)`. The test uses it for every call authenticated by the API key, and it chains `.its('status')` on the result.
- `tests/support/e2e/integrator.ts` provides `seededSubscription()`, which yields a `url` whose origin is the demo receiver. It also provides `datetimeLocalIn(ms)`, which fills the expiry input.

## Notes
- The expiry steps are skipped when the `liveProfile` env value is `true`. `cy.travel` moves the demo backend's clock, so those steps are demo-only.
- The test relies on custom Cypress commands (`cy.loginAs`, `cy.restore`, `cy.step`, `cy.travel`) that are not defined in this file.
- The "Expired" chip reads the browser's clock, which `cy.travel` doesn't move. The test therefore uses `cy.clock(..., ['Date'])` to fake only `Date`.
- Two hours idle exceeds the admin's 30-minute staff session. The test waits for `nav-login-link` and calls `loginAs('admin')` again before checking the list.
- The key must also hold `read:User` because a webhook can only carry events its writer may read.
- The audit credential is taken with `secret.slice(0, 11)`, not by splitting on `_`, because the base64url prefix may contain `_`.
- The receiver's origin is used for the subscription URL because the SSRF guard allows a private address there.

---
source: tests/e2e/specs/journeys/in1-a-key-does-what-it-was-given.cy.ts
source_sha256: e837cfb83f5c468dc99f38bb3be3ad171dee32960837ac657ca8a59a74b925fa
context_sha256: 3e5092988133516a8ebdf8c1b89fd2c6c6ab3ad902fa0aece242c227b081f669
generated_at: 2026-12-14T11:50:08.217209+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in1-a-key-does-what-it-was-given.cy.ts

## Purpose
Cypress end-to-end journey "IN1" (tagged `@smoke`, requires the `api-keys` and `webhooks` modules). It checks the full lifecycle of a scoped API key. An admin mints a read-only key with an expiry. The secret is shown once. The integrator's script can read with the key but is refused a write. Revoking the key, or logging out everywhere, cuts off its access.

## Key elements
- `GIVEN` is `read:WebhookSubscription`, the single permission the key gets. A guest can't make that read, so a successful call proves the key was recognised. The refused write fails for lack of `create:WebhookSubscription`, not for lack of a login.
- `DAY_MS` is one day in milliseconds, used for the key's expiry.
- `KEY_NAME` is `in1-reader-<Date.now()>`. It is unique per run so runs on one backend don't read each other's rows.
- `A_WRITE` is a subscription body the key must not be allowed to create.
- A single `it` runs inside a `beforeEach` that visits `/en`, calls `cy.restore()`, then visits `/en` again. The `it` is divided into `cy.step` stages:
  1. **Mint:** the admin fills the `/en/api-keys/create` form (name, permission, expiry via `datetimeLocalIn`) and submits it.
  2. **Reveal:**
     - The secret must match `/^sk_/`.
     - The curl line in the dialog is parsed. Its bearer must equal the secret, and its path must end in `/locales`.
     - The curl line is not sent at this step, because a call would mark the key used before the list is asserted unused.
     - After the user confirms and continues, the list row shows `active` status and `data-used="no"`. The secret does not appear in the body, including after a reload.
  3. **Mint mail:** the admin is mailed a "key minted" message that mentions the key name and does not contain the secret.
  4. **Read:** a guest gets 401 on `GET /webhooks/subscriptions`. The key gets 200.
  5. **Curl-line key:** `GET /locales` returns 200 with the key and 401 with a one-character-altered key.
  6. **Write:** `POST /webhooks/subscriptions` with the key returns 403.
  7. **Used:** the test polls `GET /api-keys` through `eventually` until `lastUsedAt` is set. The list then shows `data-used="yes"`.
  8. **Revoke:** the admin clicks revoke and confirms. The row shows `revoked` and no revoke button. Both `/webhooks/subscriptions` and `/locales` return 401.
  9. **Logout everywhere:** a second key is minted and works. The admin uses "log out everywhere" on `/en/profile`, after which the key returns 401. A "key revoked" mail mentioning the second key's name arrives. After logging in again, the key's row shows `revoked`.

## Relationships
- `tests/support/e2e/harness.ts` provides `requestAsGuest` and `requestWithKey`, the raw HTTP calls made without a session and with a bearer key.
- `tests/support/e2e/integrator.ts` provides `datetimeLocalIn`, which formats the expiry value typed into the form.
- `tests/support/e2e/steps.ts` provides `eventually`, which polls until the key's `lastUsedAt` appears.
- `scripts/e2e/mail-filters.ts` provides `byTemplate`, which matches mail by template name.
- `scripts/e2e/mail-message.ts` provides `mailMentions`, which checks a mail for the key name or the secret.

## Notes
- The test is one long chain. Every later step depends on `secret`, so it is nested inside a single `.then` callback.
- The curl line is deliberately not sent from the reveal step. The first real use of the parsed key comes after the script's first read.
- `display:Product` was rejected as the granted permission in the header comment. A guest reads a published product the same way, so it would prove less.
- The file uses custom Cypress commands (`cy.step`, `cy.restore`, `cy.loginAs`, `cy.accountOf`, `cy.emailTo`, `cy.apiAs`, `cy.mintApiKey`) that are not defined here.

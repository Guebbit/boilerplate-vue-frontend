---
source: tests/e2e/specs/journeys/in1-a-key-does-what-it-was-given.cy.ts
source_sha256: c48cb0d4c0ac74798b7ad2cfbfa9d1d1984c727d8c71b9f2185ad9555b8e8ff2
context_sha256: 3e5092988133516a8ebdf8c1b89fd2c6c6ab3ad902fa0aece242c227b081f669
generated_at: 2026-12-24T23:46:25.396196+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in1-a-key-does-what-it-was-given.cy.ts

## Purpose
Cypress end-to-end journey "IN1" (tagged `@smoke`, requires the `api-keys` and `webhooks` modules). It checks the full lifecycle of a scoped API key. The admin mints a read-only key with an expiry. The secret is shown once. The integrator's script can read with the key but is refused writes. Revoking the key stops all access.

## Key elements
- `GIVEN` is the single permission granted to the key, `read:WebhookSubscription`. A guest can't make this read, so a successful read shows the key was recognised. A refused write therefore means the key lacks `create:WebhookSubscription`, not that the caller isn't logged in.
- `DAY_MS` is the key lifetime (one day), passed to `datetimeLocalIn` for the expiry field.
- `KEY_NAME` is a timestamp-suffixed name that keeps runs on the same backend from reading each other's rows.
- `A_WRITE` is the subscription body used for the `POST` that must be refused.
- The single `it` runs these steps in order:
  1. **Mint:** the admin fills the create form (name, permission, expiry).
  2. **Reveal:** the secret must match `/^sk_/`. The page's curl line is parsed. Its bearer must equal the secret, and its path must end in `/locales`. After the reveal is confirmed, the list must not contain the secret, even after a reload. The row shows status `active` and `data-used="no"`.
  3. **Mail:** a mail from the minted-key template mentions the key name and never the secret.
  4. **Read/write:**
     - A guest gets 401 on `GET /webhooks/subscriptions`.
     - The key gets 200 on the same call.
     - The key's `GET /locales` returns 200, and a mistyped key returns 401.
     - `POST /webhooks/subscriptions` with the key returns 403.
  5. **Used:** the API list is polled until `lastUsedAt` is set. The UI row then shows `data-used="yes"`.
  6. **Revoke:** the admin revokes the key in the UI. The row shows `revoked` and has no revoke button. The key then gets 401 on both endpoints.
  7. **Logout everywhere:** a second key is minted. Logging out everywhere from the profile page revokes it, the key gets 401, and a mail from the revoked-key template mentions it. After the admin logs back in, the list shows it as `revoked`.

## Relationships
- `tests/support/e2e/harness.ts` supplies `requestAsGuest` and `requestWithKey`, which make the unauthenticated and bearer-key HTTP calls.
- `tests/support/e2e/integrator.ts` supplies `datetimeLocalIn`, which formats the expiry input value.
- `tests/support/e2e/steps.ts` supplies `eventually`, which polls until the key's `lastUsedAt` appears.
- `scripts/e2e/mail-filters.ts` supplies `byTemplate`, which matches mails by template.
- `scripts/e2e/mail-message.ts` supplies `mailMentions`, which checks whether a mail mentions the key name or the secret.

## Notes
- The curl line is parsed but not executed at the reveal step, because a call would mark the key as used before the list is asserted unused. The parsed key is sent only after the script's first read.
- `readAll:Product` was deliberately not used as the given permission. A published product reads the same for a guest, so it would prove less.
- `beforeEach` visits `/en`, runs `cy.restore()`, then visits `/en` again.
- Most of the test body is nested inside the `.then` callback that receives the secret.

---
source: tests/e2e/specs/journeys/in2-a-key-follows-its-minter.cy.ts
source_sha256: 548ad36e117037726fde0f7e0c59e5f4ea4aedb632de7d2428d5d65e7a0f7ac5
context_sha256: 8becb073a0226d6253cc775dbdb87c90e3746f45d6c86e36db70f702e41f5811
generated_at: 2026-12-14T11:50:18.761017+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/in2-a-key-follows-its-minter.cy.ts

## Purpose
Cypress end-to-end journey "IN2 · A key follows its minter". It checks that an API key is only as valid as the account that minted it. The key is read-only (`read:WebhookSubscription`). The test follows it through the minter's ban, unban, demotion and re-promotion, and finally through the minter removing their authenticator app. It requires the modules `account, api-keys, users, webhooks`.

## Key elements
- `GIVEN`: the single permission granted to the key (`read:WebhookSubscription`).
- `DAY_MS`: the key's lifetime of one day, passed to `datetimeLocalIn` for the expiry field.
- `ONE_STEP_MS` (31 s): a wait longer than one TOTP step, so the next code is newer than the last one used. The backend accepts each step only once.
- `KEY_NAME` (`in2-reader`): the key's name, used to find its row on the key list.
- `expectKeyStatus(status)`: visits `/en/api-keys` and asserts the `data-status` of the key's status chip (`active`, `suspended` or `revoked`).
- `AuditRowLike`: a minimal audit-row type (`action`, `actorRole`).
- A single `it` that runs the whole story. Each stage is announced with `cy.step`:
  1. Promote `secondUser` to admin, enrol an authenticator app, mint the key through the UI, and read the secret (`sk_…`). The key reads `/webhooks/subscriptions` with 200.
  2. A moderator sees no `user-manage-access` control. A direct `POST /users/:id/deactivate` is refused with 403 `ROLE_MANAGEMENT_REQUIRED`, and the key still reads.
  3. The root admin bans the minter through the access dialog. The key then gets 401 and the list shows `suspended`.
  4. Reactivating the minter brings the key back (200, `active`).
  5. Revoking the minter's role makes the key get 403, because it floors to customer rules. Reassigning admin restores 200.
  6. The audit log, polled with `eventually`, contains an `admin.user.banned` row with `actorRole` `admin`.
  7. The minter logs in through the TOTP challenge, waits `ONE_STEP_MS`, and removes the authenticator app from the profile page. The key then gets 401, and the key list shows `revoked`.

## Relationships
- `harness.ts`: provides `requestWithKey` (calls the API with the minted key), `loginDevice` (an API session for the moderator's direct request) and `totpCodeFor` (generates TOTP codes from the secret).
- `integrator.ts`: provides `datetimeLocalIn`, which formats the key's expiry value for the form input.
- `security-steps.ts`: provides `enrolAuthenticatorApp`, which returns the TOTP secret, and `loginToChallenge`, which logs in as far as the two-factor challenge.
- `steps.ts`: provides `eventually`, which polls until a condition holds, and `refusedWith`, which asserts a refusal status and error code.
- The test also relies on custom Cypress commands defined elsewhere: `restore`, `accountInRole`, `accountOf`, `apiAs`, `loginAs`, `switchUser`, `logout` and `step`.

## Notes
- The authenticator removal must stay last. It revokes all of the minter's keys, and the earlier steps need the key alive.
- A banned or revoked key returns 401. A key whose minter has lost a role returns 403. The final check relies on this difference to show the key was revoked, not floored.
- Staff roles grant nothing until an authenticator app is armed, so enrolment comes before key creation.
- The `cy.wait(ONE_STEP_MS)` is deliberate, and the ESLint no-unnecessary-waiting rule is disabled for that line.

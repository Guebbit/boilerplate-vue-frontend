---
source: tests/e2e/specs/journeys/op32-people-and-keys-ask-a-fresh-session.cy.ts
source_sha256: ead9d889f7ee536806e5057eb9134fca278d838a484c19cede25c09c2d112e93
context_sha256: f89226a99f37e8670a72c5a7fdb440d633ef928eadfbd469fefbd1421ad031df
generated_at: 2026-12-14T11:52:39.267679+00:00
model: claude-code:claude-sonnet-5-5
---

# tests/e2e/specs/journeys/op32-people-and-keys-ask-a-fresh-session.cy.ts

## Purpose
A Cypress end-to-end journey (OP32) that checks which actions ask the administrator for their password again once the sign-in is older than the five-minute critical window. Granting a role, taking a role away, creating an account with a role and minting an API key must ask. Editing a phone and revoking a key must not. It runs only on the demo backend, because it moves that backend's clock. The file declares `// requires-module: account, api-keys, users`.

## Key elements
- `PAST_CRITICAL_MS` (400 000): each time jump. It is past the 300 s critical window and inside the access token's 600 s life.
- `DAY_MS`: one day, used as the minted key's lifetime.
- `UserLike`: a minimal `{ role?: string }` type for reading a user back through the API.
- `wrongThenRight()`: drives the `reauth-dialog`. It types a wrong password and checks the dialog stays up with an error message. It then types the admin's real password (from `cy.accountOf('admin')`) and checks the dialog closes.
- `pickRole(userId, label)`: visits `/en/users/:id`, opens manage-access, picks a role option, then clicks continue and confirm.
- The `describe` block's `beforeEach` visits `/en`, calls `cy.restore()`, then visits `/en` again. Its single `it` calls `cy.skipUnlessDemo()` and runs these steps in order:
  1. Sign in as admin and jump the clock.
  2. Grant `manager` to an unverified account. A re-auth is required. The test then polls until the API shows the role.
  3. Edit the phone. No re-auth is expected.
  4. Remove the role ("No staff role"). A re-auth is required, and the test polls until the role is no longer `manager`.
  5. Create an account with the `manager` role. A re-auth is required, and the page lands on `/en/users/<24-hex id>`.
  6. Create an API key with `read:WebhookSubscription` and a one-day expiry. A re-auth is required. The test checks that the revealed secret starts with `sk_`, then confirms it is saved.
  7. Revoke the key. No re-auth is expected, and the row's status becomes `revoked`.

## Relationships
- `tests/support/e2e/integrator.ts`: supplies `datetimeLocalIn`, which fills the key's expiry field.
- `tests/support/e2e/steps.ts`: supplies `eventually`, which the test uses to poll until a predicate on the user's role holds.
- The test also relies on custom Cypress commands defined elsewhere: `restore`, `skipUnlessDemo`, `accountInRole`, `accountOf`, `loginAs`, `travel`, `step`, `pickOption` and `apiAs`.

## Notes
- The role removal in step 4 has no `travel` of its own. The password given for the grant is still about 400 s old, which is past the window, so the removal asks again.
- Each jump must stay inside the staff idle limit, which the requests between jumps reset.
- The grant, the removal and the revoke are checked through the UI. The role changes are also checked through the API.
